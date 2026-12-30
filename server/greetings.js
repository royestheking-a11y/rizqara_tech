const { Greeting } = require('./models/Schemas');

const dhakaDay = (now = Date.now()) => new Date(now + 6 * 3600000).toISOString().slice(0, 10);
/** The greeting for today in Bangladesh. When two overlap, the one that ends first is shown. */
const liveGreeting = (now) => Greeting.findOne({ isActive: true, startsOn: { $lte: dhakaDay(now) }, endsOn: { $gte: dhakaDay(now) } })
    .select('-_id -__v -createdAt -updatedAt -isActive').sort({ endsOn: 1, startsOn: -1, _id: 1 }).lean();

function mountGreetings(router, ready) {
    router.get('/greetings/live', ready, async (req, res) => res.set('Cache-Control', 'no-cache').json(await liveGreeting()));
}

module.exports = { mountGreetings, liveGreeting };
