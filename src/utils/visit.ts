import { API_URL } from './api';
import { readConsent } from './consent';

const VISITOR = 'rizqara_visitor_id';
const ARRIVED = 'rizqara_arrived';
const readable = (path: string) => !/^\/(admin|api)(\/|$)/i.test(path);

/** A random number for this browser. It exists only after the visitor allows analytics. */
export function visitorId() {
    if (!readConsent().analytics || !crypto.randomUUID) return null;
    let id = localStorage.getItem(VISITOR);
    if (!id) { id = crypto.randomUUID(); localStorage.setItem(VISITOR, id); }
    return id;
}

const places: [RegExp, string][] = [
    [/google/, 'google'], [/bing/, 'bing'], [/duckduckgo|yahoo|yandex|ecosia|brave/, 'search'],
    [/facebook|fb\.|messenger/, 'facebook'], [/instagram/, 'instagram'], [/linkedin|lnkd/, 'linkedin'], [/youtu/, 'youtube'],
    [/whatsapp|wa\.me/, 'whatsapp'], [/twitter|^t\.co$|^x(\.com)?$/, 'x'], [/chatgpt|openai|claude|gemini|perplexity|copilot/, 'ai'],
    [/github/, 'github'], [/clutch/, 'clutch'],
];
/** Where the visitor came from, as one word. The full address of the other site is not kept. */
export function cameFrom(referrer: string, search: string, host: string) {
    const params = new URLSearchParams(search);
    let site = params.get('utm_source')?.toLowerCase() || (params.has('gclid') ? 'google' : params.has('fbclid') ? 'facebook' : '');
    if (!site && referrer) { try { site = new URL(referrer).hostname.toLowerCase(); } catch { /* Not an address. */ } }
    if (!site || site.replace(/^www\./, '') === host.replace(/^www\./, '')) return 'direct';
    if (/gemini\.google/.test(site)) return 'ai';
    return places.find(([pattern]) => pattern.test(site))?.[1] || 'other';
}
export function deviceOf(agent: string, touchPoints = 0) {
    if (/iPad|Tablet|PlayBook|Silk/i.test(agent) || (/Android/i.test(agent) && !/Mobile/i.test(agent)) || (/Macintosh/.test(agent) && touchPoints > 1)) return 'tablet';
    return /Mobi|iPhone|Android/i.test(agent) ? 'phone' : 'computer';
}
export function browserOf(agent: string) {
    if (/FBAN|FBAV|Instagram|LinkedInApp|Line\//.test(agent)) return 'in_app';
    if (/Edg(e|A|iOS)?\//.test(agent)) return 'edge';
    if (/OPR\/|Opera/.test(agent)) return 'opera';
    if (/SamsungBrowser/.test(agent)) return 'samsung';
    if (/Firefox|FxiOS/.test(agent)) return 'firefox';
    if (/Chrome|CriOS/.test(agent)) return 'chrome';
    return /Safari/.test(agent) ? 'safari' : 'other';
}

function send(route: string, body: object) {
    return fetch(`${API_URL}/analytics/${route}`, {
        method: 'POST', credentials: 'include', keepalive: true,
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ consent: true, ...body }),
    });
}

/** Counts a page and returns its number, so its reading time can follow. Null when the visitor has not allowed it. */
export function recordView(path: string): { eventId: string; visitor: string } | null {
    if (!readable(path)) return null;
    try {
        const visitor = visitorId();
        if (!visitor) return null;
        const eventId = crypto.randomUUID();
        const first = !sessionStorage.getItem(ARRIVED);
        if (first) sessionStorage.setItem(ARRIVED, '1');
        const { userAgent, maxTouchPoints } = navigator;
        void send('view', {
            eventId, visitor, path,
            device: deviceOf(userAgent, maxTouchPoints), browser: browserOf(userAgent),
            language: document.documentElement.lang === 'bn' ? 'bn' : 'en', zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            ...(first ? { from: cameFrom(document.referrer, window.location.search, window.location.hostname) } : {}),
        }).catch(() => {});
        return { eventId, visitor };
    } catch { return null; /* Counting must never interrupt browsing. */ }
}

export function recordTime(view: { eventId: string; visitor: string }, seconds: number) {
    if (seconds < 1 || !readConsent().analytics) return;
    void send('time', { ...view, seconds }).catch(() => {});
}

export function recordAction(action: string, source?: string | null) {
    const path = window.location.pathname;
    if (!readable(path)) return;
    try {
        const visitor = visitorId();
        if (visitor) void send('view', { eventId: crypto.randomUUID(), visitor, path, action, ...(source ? { source } : {}) }).catch(() => {});
    } catch { /* Counting must never interrupt the task. */ }
}
