import { useEffect, useState } from 'react';
import { apiRequest } from './api';
import { allowsFormVisit } from './consent';
import { visitorId } from './visit';
import { dhakaToday } from './offers';

export type SiteEvent = {
    id: string; slug?: string; title: string; title_bn?: string; type: string;
    description: string; description_bn?: string; details?: string; details_bn?: string; topics?: string; topics_bn?: string;
    audience?: string; audience_bn?: string; speaker?: string; startsOn?: string; endsOn?: string; startTime?: string; endTime?: string;
    mode?: string; venue?: string; fee?: string; image?: string; finished?: boolean; registrationOpen?: boolean; isActive?: boolean;
};
export type EventRegistration = {
    id: string; eventId: string; eventTitle: string; name: string; email: string; phone: string; work?: string; question?: string;
    visitor?: string; date: string; read: boolean; status: string;
};
export const eventTypes: Record<string, string> = { Webinar: 'ওয়েবিনার', Workshop: 'ওয়ার্কশপ', Seminar: 'সেমিনার', Conference: 'কনফারেন্স', Meetup: 'মিটআপ' };
export const eventModes: Record<string, string> = { Online: 'অনলাইনে', 'In person': 'সরাসরি' };

export const eventPath = (event: SiteEvent) => `/events/${event.slug || event.id}`;
// The same rules as server/events.js.
export const isOver = (event: SiteEvent) => Boolean(event.finished || (event.startsOn && (event.endsOn || event.startsOn) < dhakaToday()));
export const canRegister = (event: SiteEvent) => event.registrationOpen !== false && !isOver(event);

const showDay = (value: string, bn: boolean) => new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(value));
export function eventDate(event: SiteEvent, bn: boolean) {
    if (!event.startsOn) return isOver(event) ? '' : bn ? 'তারিখ শিগগিরই জানানো হবে' : 'Date coming soon';
    const first = showDay(event.startsOn, bn);
    return event.endsOn && event.endsOn > event.startsOn ? `${first} – ${showDay(event.endsOn, bn)}` : first;
}
const showTime = (value: string, bn: boolean) => new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date(`2000-01-01T${value}:00Z`));
export function eventTime(event: SiteEvent, bn: boolean) {
    if (!event.startTime) return '';
    return `${showTime(event.startTime, bn)}${event.endTime ? ` – ${showTime(event.endTime, bn)}` : ''} (${bn ? 'বাংলাদেশ সময়' : 'Bangladesh time'})`;
}

let request: Promise<SiteEvent[]> | undefined, askedAt = 0;
function loadEvents() {
    if (!request || Date.now() - askedAt > 60000) {
        askedAt = Date.now();
        request = apiRequest('events/live').then(response => response.json()).catch(error => { request = undefined; throw error; });
    }
    return request;
}
export function useEvents() {
    const [events, setEvents] = useState<SiteEvent[]>([]);
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
    useEffect(() => {
        let current = true;
        loadEvents().then(list => { if (current) { setEvents(list); setStatus('ready'); } }).catch(() => { if (current) setStatus('error'); });
        return () => { current = false; };
    }, []);
    return { events, status };
}

export const register = (event: SiteEvent, form: FormData) => apiRequest(`events/${encodeURIComponent(event.id)}/register`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...Object.fromEntries(form), ...(allowsFormVisit() ? { visitor: visitorId() } : {}) }),
});

/** Tells search engines about a coming event. server/events.js writes the same. */
export function eventSchema(event: SiteEvent, site: string) {
    if (event.finished || !event.startsOn || (event.mode !== 'Online' && !event.venue)) return undefined; // Search engines need a day and a place.
    const moment = (date: string, time?: string) => time ? `${date}T${time}:00+06:00` : date;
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

