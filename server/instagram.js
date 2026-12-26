const mongoose = require('mongoose');
const { requireAdmin, rateLimit } = require('./security');
const { Blog } = require('./models/Schemas');
const { shareArticle, recentShares, hasShare, shareImage } = require('./social-share');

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

async function assignedInstagram(base, options) {
    const { data } = await readJson(base + '/me/assigned_instagram_accounts?fields=id,username', options);
    const account = Array.isArray(data) && data.find(item => item.username?.toLowerCase() === feedId);
    if (!account || !/^\d{1,30}$/.test(String(account.id))) throw new Error('Instagram account is not assigned');
    return account.id;
}

async function pageToken(base, options) {
    const page = await readJson(`${base}/${facebookPageId}?fields=access_token`, options);
    if (typeof page.access_token !== 'string') throw new Error('Facebook Page is not assigned');
    return page.access_token;
}

// Posting needs the system user token; without it articles are simply not shared.
function publisher() {
    const config = configuration();
    if (!config?.token.startsWith('EAA')) return null;
    const base = `https://graph.facebook.com/${config.version}`;
    const as = token => ({ headers: { Authorization: `Bearer ${token}` }, redirect: 'error', signal: AbortSignal.timeout(30000) });
    const send = async (path, token, body) => {
        const options = as(token);
        const { id } = await readJson(`${base}/${path}`, {
            ...options, method: 'POST', headers: { ...options.headers, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
        });
        if (typeof id !== 'string') throw new Error('Meta did not confirm the post');
        return id;
    };
    return {
        postToPage: async body => send(`${facebookPageId}/feed`, await pageToken(base, as(config.token)), body),
        postToInstagram: async body => {
            const account = await assignedInstagram(base, as(config.token));
            const container = await send(`${account}/media`, config.token, body);
            for (let attempt = 0; attempt < 20; attempt++) {
                const { status_code: status } = await readJson(`${base}/${container}?fields=status_code`, as(config.token));
                if (status === 'FINISHED') return send(`${account}/media_publish`, config.token, { creation_id: container });
                if (status !== 'IN_PROGRESS') throw new Error('Instagram could not use the picture');
                await new Promise(resolve => setTimeout(resolve, 3000));
            }
            throw new Error('Instagram took too long to prepare the picture');
        },
    };
}

function shareNewArticle(article) {
    const meta = publisher();
    if (!meta) return;
    void shareArticle(article, meta)
        .then(refreshFeed)
        .catch(error => console.error('Sharing a new article failed:', error.message));
}

// An article that ships with the site is posted once when it carries its own words for social media.
async function shareShippedArticles(articles = require('../src/data/blogs.json')) {
    const meta = publisher();
    if (!meta) return;
    for (const article of articles.filter(item => item.share)) {
        if (await hasShare(article.id) || !await Blog.exists({ id: article.id })) continue;
        // The article and its picture come from two hosts, and either may still be putting this version online.
        const ready = async (url, type) => {
            const answer = await fetch(url, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(10000) }).catch(() => null);
            return Boolean(answer?.ok && answer.headers.get('content-type')?.startsWith(type));
        };
        for (let attempt = 0; attempt < 20; attempt++) {
            if (await ready(shareImage(article.image), 'image/') && await ready(`https://www.rizqara.tech/blog/${article.slug}`, 'text/html')) {
                await shareArticle(article, meta);
                await refreshFeed();
                break;
            }
            await new Promise(resolve => setTimeout(resolve, 15000));
        }
    }
}

// Newer apps: one system user token from Meta reads both the Instagram account and the Facebook Page.
function metaSources(config, options) {
    const base = `https://graph.facebook.com/${config.version}`;
    const instagram = async () => instagramMedia(base, await assignedInstagram(base, options), options);
    const facebook = async () => {
        const query = new URLSearchParams({
            fields: 'id,message,created_time,permalink_url,full_picture,status_type',
            limit: '24',
        });
        const { data } = await readJson(`${base}/${facebookPageId}/published_posts?${query}`,
            { ...options, headers: { Authorization: `Bearer ${await pageToken(base, options)}` } });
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
            const newest = list => [...list].sort((a, b) => b.timestamp - a.timestamp).slice(0, 24);
            const posts = newest(instagram).concat(newest(facebook)).sort((a, b) => b.timestamp - a.timestamp);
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
            sharing: Boolean(publisher()),
            shares: await recentShares(),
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

    // Tries again only where an earlier attempt failed.
    router.post('/instagram/admin/share/:id', requireAdmin, rateLimit('social-share', 5, 60000), ready, async (req, res) => {
        const meta = publisher();
        if (!meta) return res.status(503).json({ error: 'Connect Facebook and Instagram in the server environment first.' });
        const article = await hasShare(req.params.id) && await Blog.findOne({ id: req.params.id }).lean();
        if (!article) return res.status(404).json({ error: 'This article is not waiting to be shared.' });
        await shareArticle(article, meta);
        res.sendStatus(204);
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

module.exports = { mountInstagram, startInstagramSync, shareNewArticle, shareShippedArticles };
