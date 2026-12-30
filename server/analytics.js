const mongoose = require('mongoose');
const restaurant = require('../shared/restaurant-service.json');
const { requireAdmin, rateLimit } = require('./security');

// Every visit is deleted by the database after 90 days.
const schema = new mongoose.Schema({
    eventId: { type: String, unique: true }, visitor: String, path: String, action: String, source: String,
    from: String, country: String, device: String, browser: String, language: String, seconds: Number,
    createdAt: { type: Date, default: Date.now, expires: 7776000 },
});
schema.index({ createdAt: 1, path: 1 });
schema.index({ visitor: 1, createdAt: 1 });
const View = mongoose.model('PageView', schema);

const actions = new Set(['estimate_completed', 'estimate_shared', 'booking_clicked', 'inquiry_sent', 'whatsapp_clicked', 'phone_clicked', 'email_clicked', 'academy_sample_click', 'restaurant_quote_clicked', 'restaurant_inquiry_sent', 'restaurant_scorecard_view']);
const campaignSources = new Set(['facebook', 'instagram', 'linkedin', 'case_study']);
const restaurantActions = ['restaurant_scorecard_view', 'restaurant_quote_clicked', 'restaurant_inquiry_sent'];
// Details outside these lists are left out, so nothing a visitor types can end up in the report.
const details = {
    from: new Set(['direct', 'google', 'bing', 'search', 'facebook', 'instagram', 'linkedin', 'youtube', 'whatsapp', 'x', 'ai', 'github', 'clutch', 'other']),
    device: new Set(['phone', 'tablet', 'computer']),
    browser: new Set(['chrome', 'safari', 'firefox', 'edge', 'samsung', 'opera', 'in_app', 'other']),
    language: new Set(['bn', 'en']),
};
const isId = value => typeof value === 'string' && /^[a-f0-9-]{36}$/i.test(value);
const isBot = req => /bot|crawler|spider|headless/i.test(req.get('user-agent') || '');

/** The country of a device clock, such as Asia/Dhaka. It is close enough for a report, and no IP address is looked up or kept. */
const countries = new Map();
const clock = zone => new Intl.DateTimeFormat('en', { timeZone: zone }).resolvedOptions().timeZone;
const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
for (const code of letters.flatMap(a => letters.map(b => a + b))) {
    const place = new Intl.Locale('und-' + code);
    for (const zone of place.getTimeZones?.() || place.timeZones || []) countries.set(clock(zone), place.region);
}
function countryOf(zone) {
    if (typeof zone !== 'string' || zone.length > 60) return undefined;
    try { return countries.get(clock(zone)); } catch { return undefined; }
}

const viewsOnly = { $match: { action: { $exists: false } } };
/** How many visitors, not page views, fall under each value of a detail. */
const visitorsBy = field => [
    { $match: { action: { $exists: false }, [field]: { $exists: true } } },
    { $group: { _id: { value: `$${field}`, visitor: '$visitor' } } },
    { $group: { _id: '$_id.value', count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } }, { $limit: 12 },
];

module.exports = function (router) {
    router.post('/analytics/view', rateLimit('pageview', 600), async (req, res, next) => {
        const { eventId, visitor, path, consent, action, source, zone } = req.body || {};
        if (consent !== true || (action !== undefined && !actions.has(action)) || !isId(eventId) || !isId(visitor) || typeof path !== 'string' || path.length > 300 || !/^\/(?:[a-z0-9_/-]*)$/i.test(path) || /^\/(admin|api)(\/|$)/i.test(path)) return res.status(400).json({ error: 'Invalid page view' });
        if (source !== undefined && (!campaignSources.has(source) || !restaurantActions.includes(action))) return res.status(400).json({ error: 'Invalid campaign source' });
        if (isBot(req)) return res.sendStatus(204);
        const record = { visitor, path, createdAt: new Date() };
        if (action) record.action = action;
        if (source) record.source = source;
        for (const [key, allowed] of Object.entries(details)) if (allowed.has(req.body[key])) record[key] = req.body[key];
        const country = countryOf(zone);
        if (country) record.country = country;
        try { await View.updateOne({ eventId }, { $setOnInsert: record }, { upsert: true }); res.sendStatus(204); }
        catch (error) { if (error.code === 11000) return res.sendStatus(204); next(error); }
    });

    // How long a page stayed on the screen. It is sent again when the visitor comes back to the tab, so the longest wins.
    router.post('/analytics/time', rateLimit('pagetime', 600), async (req, res, next) => {
        const { eventId, visitor, seconds, consent } = req.body || {};
        if (consent !== true || !isId(eventId) || !isId(visitor) || !Number.isInteger(seconds) || seconds < 1) return res.status(400).json({ error: 'Invalid page time' });
        try { await View.updateOne({ eventId, visitor }, { $max: { seconds: Math.min(seconds, 1800) } }); res.sendStatus(204); }
        catch (error) { next(error); }
    });

    // Runs when a visitor turns analytics off. Only their own browser knows this random number.
    router.post('/analytics/forget', rateLimit('forget', 60), async (req, res, next) => {
        const { visitor } = req.body || {};
        if (!isId(visitor)) return res.status(400).json({ error: 'Invalid visitor' });
        try {
            await Promise.all([View.deleteMany({ visitor }), ...['Message', 'EventRegistration'].map(name => mongoose.model(name).updateMany({ visitor }, { $unset: { visitor: 1 } }))]);
            res.sendStatus(204);
        } catch (error) { next(error); }
    });

    router.get('/analytics/visitor/:id', requireAdmin, async (req, res, next) => {
        if (!isId(req.params.id)) return res.status(400).json({ error: 'Invalid visitor' });
        try {
            const rows = await View.find({ visitor: req.params.id }).sort({ createdAt: 1 }).limit(200).lean();
            const known = key => rows.find(row => row[key])?.[key];
            res.set('Cache-Control', 'no-store').json({
                from: known('from'), country: known('country'), device: known('device'), browser: known('browser'), language: known('language'),
                steps: rows.map(({ path, action, seconds, createdAt }) => ({ path, action, seconds, at: createdAt })),
            });
        } catch (error) { next(error); }
    });

    router.get('/analytics/summary', requireAdmin, async (req, res, next) => {
        const days = Number(req.query.days || 7);
        if (![7, 28, 30, 90].includes(days)) return res.status(400).json({ error: 'Invalid range' });
        const now = new Date();
        const date = new Date(now.getTime() + 6 * 3600000);
        const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - 6 * 3600000 - (days - 1) * 86400000);
        try {
            const [result] = await View.aggregate([{ $match: { createdAt: { $gte: start, $lte: now } } }, { $facet: {
                restaurantCampaign: [{ $match: { source: { $in: [...campaignSources] }, action: { $in: restaurantActions } } }, { $group: { _id: { source: '$source', action: '$action' }, count: { $sum: 1 } } }],
                restaurantViews: [{ $match: { action: { $exists: false }, path: restaurant.path } }, { $count: 'count' }],
                actions: [{ $match: { action: { $in: [...actions] } } }, { $group: { _id: '$action', count: { $sum: 1 } } }],
                totals: [viewsOnly, { $group: { _id: null, views: { $sum: 1 }, visitors: { $addToSet: '$visitor' } } }, { $project: { _id: 0, views: 1, visitors: { $size: '$visitors' } } }],
                daily: [viewsOnly, { $group: { _id: { $dateToString: { date: '$createdAt', format: '%Y-%m-%d', timezone: 'Asia/Dhaka' } }, views: { $sum: 1 } } }, { $sort: { _id: 1 } }],
                pages: [viewsOnly, { $group: { _id: '$path', views: { $sum: 1 }, seconds: { $avg: '$seconds' } } }, { $sort: { views: -1 } }, { $limit: 10 }],
                from: visitorsBy('from'), countries: visitorsBy('country'), devices: visitorsBy('device'), browsers: visitorsBy('browser'), languages: visitorsBy('language'),
            } }]);
            const { restaurantViews, totals, ...report } = result;
            res.set('Cache-Control', 'no-store').json({ days, ...report, totals: totals[0] || { views: 0, visitors: 0 }, restaurantViews: restaurantViews[0]?.count || 0 });
        } catch (error) { next(error); }
    });
};
module.exports.countryOf = countryOf;
module.exports.isId = isId;
