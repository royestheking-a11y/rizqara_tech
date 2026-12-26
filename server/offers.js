const mongoose = require('mongoose');
const { requireAdmin, rateLimit } = require('./security');
const { Offer } = require('./models/Schemas');

const SOURCES = ['facebook', 'instagram', 'whatsapp', 'linkedin', 'youtube', 'google', 'other'];
// How many people saw and asked for an offer, by the place they came from. Nothing about the visitor is kept.
const OfferCount = mongoose.model('OfferCount', new mongoose.Schema({
    offer: String, source: { type: String, enum: SOURCES }, views: { type: Number, default: 0 }, claims: { type: Number, default: 0 },
}).index({ offer: 1, source: 1 }, { unique: true }));

const dhakaDay = (now = Date.now()) => new Date(now + 6 * 3600000).toISOString().slice(0, 10);
/** Offers that are switched on, started and not past their last day in Bangladesh. */
const liveOffers = (now) => Offer.find({ isActive: true, endsOn: { $gte: dhakaDay(now) }, $or: [{ startsOn: { $in: [null, ''] } }, { startsOn: { $lte: dhakaDay(now) } }] })
    .select('-_id -__v -createdAt -updatedAt -isActive').sort({ endsOn: 1, createdAt: -1 }).limit(24).lean();

function mountOffers(router, ready) {
    router.get('/offers/live', ready, async (req, res) => res.set('Cache-Control', 'no-cache').json(await liveOffers()));

    router.post('/offers/:id/count', rateLimit('offer-count', 60, 10 * 60000), ready, async (req, res) => {
        const { source, action } = req.body || {};
        if (!SOURCES.includes(source) || !['view', 'claim'].includes(action)) return res.status(400).json({ error: 'Invalid count' });
        if (/bot|crawler|spider|headless/i.test(req.get('user-agent') || '')) return res.sendStatus(204);
        if (!(await liveOffers()).some(offer => offer.id === req.params.id)) return res.status(404).json({ error: 'Offer not found' });
        const add = () => OfferCount.updateOne({ offer: req.params.id, source }, { $inc: { [action === 'claim' ? 'claims' : 'views']: 1 } }, { upsert: true });
        // Two first visitors at once can both try to create the row; the second then finds it.
        await add().catch(error => { if (error.code === 11000) return add(); throw error; });
        res.sendStatus(204);
    });

    router.get('/offers/results', requireAdmin, ready, async (req, res) =>
        res.set('Cache-Control', 'no-store').json(await OfferCount.find().select('-_id -__v').limit(5000).lean()));
}

module.exports = { mountOffers, liveOffers };
