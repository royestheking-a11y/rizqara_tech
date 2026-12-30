const crypto = require('node:crypto');
const { rateLimit } = require('./security');
const { isId } = require('./analytics');
const { Event, EventRegistration } = require('./models/Schemas');

const dhakaDay = (now = Date.now()) => new Date(now + 6 * 3600000).toISOString().slice(0, 10);
const isOver = (event, now) => event.finished || Boolean(event.startsOn) && (event.endsOn || event.startsOn) < dhakaDay(now);
const canRegister = (event, now) => event.registrationOpen !== false && !isOver(event, now);

/** Events on the website: coming ones by date, those without a date next, finished ones last. */
async function publicEvents(now) {
    const events = await Event.find({ isActive: true }).select('-_id -__v -createdAt -updatedAt -isActive').limit(100).lean();
    const rank = event => isOver(event, now) ? 2 : event.startsOn ? 0 : 1;
    return events.map(event => ({ ...event, over: isOver(event, now), open: canRegister(event, now) }))
        .sort((a, b) => rank(a) - rank(b) || (a.over ? -1 : 1) * (a.startsOn || '').localeCompare(b.startsOn || ''));
}

const text = (value, limit) => typeof value === 'string' && value.trim().length <= limit ? value.trim() : null;

function mountEvents(router, ready) {
    router.get('/events/live', ready, async (req, res) => res.set('Cache-Control', 'no-cache').json(await publicEvents()));

    router.post('/events/:id/register', rateLimit('event-registration', 40, 15 * 60000), ready, async (req, res) => {
        const body = req.body || {};
        const [name, email, phone] = [text(body.name, 120), text(body.email, 300)?.toLowerCase(), text(body.phone, 40)];
        const [work, question] = [text(body.work ?? '', 160), text(body.question ?? '', 1000)];
        if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !phone || phone.replace(/\D/g, '').length < 6 || work === null || question === null) return res.status(400).json({ error: 'Please check your name, email and phone number' });
        // People never see this field, so only a program fills it in.
        if (body.website) return res.status(201).json({ accepted: true });
        const event = await Event.findOne({ id: req.params.id, isActive: true }).lean();
        if (!event) return res.status(404).json({ error: 'Event not found' });
        if (!canRegister(event)) return res.status(409).json({ error: 'Registration for this event is closed' });
        try {
            await EventRegistration.create({ id: crypto.randomUUID(), eventId: event.id, eventTitle: event.title, name, email, phone, work, question, date: new Date().toISOString(), ...(isId(body.visitor) ? { visitor: body.visitor } : {}) });
        } catch (error) {
            // The same person sending the form again already has a place.
            if (error.code !== 11000) throw error;
        }
        res.status(201).json({ accepted: true });
    });
}

/** Tells search engines about a coming event. src/utils/events.ts writes the same. */
function eventSchema(event, site) {
    if (event.finished || !event.startsOn || (event.mode !== 'Online' && !event.venue)) return null; // Search engines need a day and a place.
    const moment = (date, time) => time ? `${date}T${time}:00+06:00` : date;
    const url = `${site}/events/${event.slug}`;
    const online = event.mode === 'Online';
    return {
        '@context': 'https://schema.org', '@type': 'Event', name: event.title, description: event.description, url,
        startDate: moment(event.startsOn, event.startTime), endDate: moment(event.endsOn || event.startsOn, event.endTime),
        eventStatus: 'https://schema.org/EventScheduled',
        ...(event.image ? { image: new URL(event.image.replace(/^(\/images\/events\/.*)\.svg$/, '$1.jpg'), site).href } : {}),
        ...(online ? { eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode', location: { '@type': 'VirtualLocation', url } }
            : { eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', location: { '@type': 'Place', name: event.venue, address: event.venue } }),
        organizer: { '@type': 'Organization', name: 'RizQara Tech', url: site },
    };
}

module.exports = { mountEvents, publicEvents, eventSchema };
