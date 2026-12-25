const mongoose = require('mongoose');
const { requireAdmin, rateLimit } = require('./security');

const postSchema = new mongoose.Schema({
    id: String,
    caption: String,
    image: String,
    permalink: String,
    type: String,
    source: { type: String, default: 'instagram' },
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
const facebookPageId = '234436593089879';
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

const imageHost = host => /\.(cdninstagram\.(com|net)|fbcdn\.net)$/.test(host);

function normalizePost(item) {
    if (!item || typeof item.id !== 'string' || !/^\d{1,30}$/.test(item.id)) return null;
    const permalink = safeUrl(item.permalink, host => host === 'www.instagram.com' || host === 'instagram.com');
    if (!permalink || !/^\/(p|reel|tv)\/[\w-]+\/?$/.test(new URL(permalink).pathname)) return null;
    const type = item.media_type;
    const timestamp = new Date(item.timestamp);
    if (!['IMAGE', 'VIDEO', 'CAROUSEL_ALBUM'].includes(type) || !Number.isFinite(timestamp.getTime())) return null;
    return {
        id: item.id,
        source: 'instagram',
        permalink,
        type,
        timestamp,
        caption: typeof item.caption === 'string' ? item.caption.slice(0, 2200) : '',
        image: safeUrl(type === 'VIDEO' ? item.thumbnail_url : item.media_url,
            imageHost),
    };
}

// The same post is often shared to both places; the opening words tell.
function captionKey(post) {
    return post.caption.toLowerCase().replace(/\s+/g, ' ').trim().slice(0, 80);
}

function normalizeFacebookPost(item) {
    if (!item || typeof item.id !== 'string' || !/^\d{1,30}_\d{1,30}$/.test(item.id)) return null;
    const permalink = safeUrl(item.permalink_url, host => host === 'www.facebook.com' || host === 'facebook.com');
    const timestamp = new Date(item.created_time);
    const caption = typeof item.message === 'string' ? item.message.slice(0, 2200) : '';
    const image = safeUrl(item.full_picture, imageHost);
    if (!permalink || !Number.isFinite(timestamp.getTime()) || (!caption && !image)) return null;
    return {
        id: item.id, source: 'facebook', permalink, timestamp, caption, image,
        type: item.status_type === 'added_video' ? 'VIDEO' : 'IMAGE',
    };
}

async function readJson(url, options) {
    const response = await fetch(url, options);
    if (!response.ok) throw new Error('Meta request failed');
    return response.json();
}

function readPosts(data, normalize) {
    if (!Array.isArray(data)) throw new Error('Unexpected Meta response');
    const posts = [...new Map(data.map(normalize).filter(Boolean).map(post => [post.id, post])).values()];
    if (data.length && !posts.length) throw new Error('Meta returned no valid posts');
    return posts;
}

async function instagramMedia(base, accountId, options) {
    const query = new URLSearchParams({
        fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp',
        limit: '24',
    });
    return readPosts((await readJson(`${base}/${accountId}/media?${query}`, options)).data, normalizePost);
}

// Older apps: a token from Instagram Login.
async function instagramLoginPosts(config, options) {
    const base = `https://graph.instagram.com/${config.version}`;
    const account = await readJson(base + '/me?fields=user_id,username', options);
    if (account.username?.toLowerCase() !== feedId || !/^\d{1,30}$/.test(String(account.user_id))) {
        throw new Error('Instagram account does not match');
    }
    return instagramMedia(base, account.user_id, options);
}

// Newer apps: one system user token from Meta reads both the Instagram account and the Facebook Page.
function metaSources(config, options) {
    const base = `https://graph.facebook.com/${config.version}`;
    const instagram = async () => {
        const { data } = await readJson(base + '/me/assigned_instagram_accounts?fields=id,username', options);
        const account = Array.isArray(data) && data.find(item => item.username?.toLowerCase() === feedId);
        if (!account || !/^\d{1,30}$/.test(String(account.id))) throw new Error('Instagram account is not assigned');
        return instagramMedia(base, account.id, options);
    };
    const facebook = async () => {
        const page = await readJson(`${base}/${facebookPageId}?fields=access_token`, options);
        if (typeof page.access_token !== 'string') throw new Error('Facebook Page is not assigned');
        const query = new URLSearchParams({
            fields: 'id,message,created_time,permalink_url,full_picture,status_type',
            limit: '24',
        });
        const { data } = await readJson(`${base}/${facebookPageId}/published_posts?${query}`,
            { ...options, headers: { Authorization: `Bearer ${page.access_token}` } });
        return readPosts(data, normalizeFacebookPost);
    };
    return [instagram(), facebook()];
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
            const previous = (await Feed.findById(feedId).lean())?.posts ?? [];
            const results = await Promise.allSettled(config.token.startsWith('EAA')
                ? metaSources(config, options) : [instagramLoginPosts(config, options)]);
            if (results.every(result => result.status === 'rejected')) throw new Error('No social posts could be read');
            // A source that failed this time keeps the posts it had.
            const [instagram, facebook = []] = results.map((result, index) => result.status === 'fulfilled' ? result.value
                : previous.filter(post => (post.source === 'facebook') === (index === 1)));
            const seen = new Set(instagram.map(captionKey).filter(Boolean));
            const posts = [...instagram, ...facebook.filter(post => !seen.has(captionKey(post)))]
                .sort((a, b) => b.timestamp - a.timestamp).slice(0, 24);
            await Feed.updateOne({ _id: feedId }, { $set: { posts, syncedAt: new Date() } }, { upsert: true });
            if (results.some(result => result.status === 'rejected')) throw new Error('One source could not be read');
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
        if (!/^\d{1,30}(_\d{1,30})?$/.test(id) || typeof hidden !== 'boolean') return res.status(400).json({ error: 'Invalid visibility update.' });
        const result = await Feed.updateOne({ _id: feedId, 'posts.id': id },
            hidden ? { $addToSet: { hidden: id } } : { $pull: { hidden: id } });
        if (!result.matchedCount) return res.status(404).json({ error: 'Post is no longer in the feed.' });
        res.sendStatus(204);
    });
}

module.exports = { mountInstagram, startInstagramSync };
