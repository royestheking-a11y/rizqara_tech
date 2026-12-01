const mongoose = require('mongoose');
const { requireAdmin, rateLimit } = require('./security');

const postSchema = new mongoose.Schema({
    id: String,
    caption: String,
    image: String,
    permalink: String,
    type: String,
    timestamp: Date,
}, { _id: false });

const schema = new mongoose.Schema({
    _id: String,
    posts: [postSchema],
    hidden: { type: [String], default: undefined },
    syncedAt: Date,
});
const Feed = mongoose.model('InstagramFeed', schema);
const feedId = 'rizqaratech';
const syncInterval = 15 * 60 * 1000;
let pendingSync;
let syncFailed = false;

function configuration() {
    const token = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();
    const version = process.env.INSTAGRAM_API_VERSION?.trim();
    return token && /^v\d+\.\d+$/.test(version) ? { token, version } : null;
}

function safeUrl(value, hostAllowed) {
    try {
        const url = new URL(value);
        return url.protocol === 'https:' && !url.username && !url.password && !url.port &&
            hostAllowed(url.hostname) ? url.href : undefined;
    } catch {
        return undefined;
    }
}

function normalizePost(item) {
    if (!item || typeof item.id !== 'string' || !/^\d{1,30}$/.test(item.id)) return null;
    const permalink = safeUrl(item.permalink, host => host === 'www.instagram.com' || host === 'instagram.com');
    if (!permalink || !/^\/(p|reel|tv)\/[\w-]+\/?$/.test(new URL(permalink).pathname)) return null;
    const type = item.media_type;
    const timestamp = new Date(item.timestamp);
    if (!['IMAGE', 'VIDEO', 'CAROUSEL_ALBUM'].includes(type) || !Number.isFinite(timestamp.getTime())) return null;
    return {
        id: item.id,
        permalink,
        type,
        timestamp,
        caption: typeof item.caption === 'string' ? item.caption.slice(0, 2200) : '',
        image: safeUrl(type === 'VIDEO' ? item.thumbnail_url : item.media_url,
            host => /\.(cdninstagram|fbcdn)\.net$/.test(host)),
    };
}

async function refreshFeed() {
    const config = configuration();
    if (!config) return;
    if (pendingSync) return pendingSync;
    pendingSync = (async () => {
        try {
            const options = {
                headers: { Authorization: `Bearer ${config.token}` },
                redirect: 'error',
                signal: AbortSignal.timeout(10000),
            };
            const base = `https://graph.instagram.com/${config.version}`;
            const profile = await fetch(base + '/me?fields=user_id,username', options);
            if (!profile.ok) throw new Error('Instagram account check failed');
            const account = await profile.json();
            if (account.username?.toLowerCase() !== feedId || !/^\d{1,30}$/.test(String(account.user_id))) {
                throw new Error('Instagram account does not match');
            }
            const query = new URLSearchParams({
                fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp',
                limit: '24',
            });
            const result = await fetch(`${base}/${account.user_id}/media?${query}`, options);
            if (!result.ok) throw new Error('Instagram media sync failed');
            const { data } = await result.json();
            if (!Array.isArray(data)) throw new Error('Unexpected Instagram response');
            const posts = [...new Map(data.map(normalizePost).filter(Boolean).map(post => [post.id, post])).values()]
                .sort((a, b) => b.timestamp - a.timestamp).slice(0, 24);
            if (data.length && !posts.length) throw new Error('Instagram returned no valid posts');
            await Feed.updateOne({ _id: feedId }, { $set: { posts, syncedAt: new Date() } }, { upsert: true });
            syncFailed = false;
        } catch {
            syncFailed = true;
            throw new Error('Instagram sync could not complete');
        }
    })().finally(() => { pendingSync = undefined; });
    return pendingSync;
}

function startInstagramSync() {
    if (!configuration()) return;
    const run = () => {
        if (mongoose.connection.readyState === 1) void refreshFeed().catch(() => {});
    };
    run();
    setInterval(run, syncInterval).unref();
}

function mountInstagram(router, ready) {
    router.get('/instagram/feed', ready, async (req, res) => {
        const feed = await Feed.findById(feedId).lean();
        const hidden = new Set(feed?.hidden);
        res.set('Cache-Control', 'no-store').json({
            posts: (feed?.posts ?? []).filter(post => !hidden.has(post.id)),
        });
    });

    router.get('/instagram/admin', requireAdmin, ready, async (req, res) => {
        const feed = await Feed.findById(feedId).lean();
        const hidden = new Set(feed?.hidden);
        res.json({
            configured: Boolean(configuration()),
            syncFailed,
            syncedAt: feed?.syncedAt ?? null,
            posts: (feed?.posts ?? []).map(post => ({ ...post, hidden: hidden.has(post.id) })),
        });
    });

    router.post('/instagram/admin/sync', requireAdmin, rateLimit('instagram-sync', 5, 60000), ready, async (req, res) => {
        if (!configuration()) return res.status(503).json({ error: 'Connect Instagram in the server environment first.' });
        try {
            await refreshFeed();
            res.sendStatus(204);
        } catch {
            res.status(502).json({ error: 'Instagram could not sync. Existing posts are still available.' });
        }
    });

    router.patch('/instagram/admin/:id', requireAdmin, ready, async (req, res) => {
        const { id } = req.params;
        const { hidden } = req.body ?? {};
        if (!/^\d{1,30}$/.test(id) || typeof hidden !== 'boolean') return res.status(400).json({ error: 'Invalid visibility update.' });
        const result = await Feed.updateOne({ _id: feedId, 'posts.id': id },
            hidden ? { $addToSet: { hidden: id } } : { $pull: { hidden: id } });
        if (!result.matchedCount) return res.status(404).json({ error: 'Post is no longer in the feed.' });
        res.sendStatus(204);
    });
}

module.exports = { mountInstagram, startInstagramSync };
