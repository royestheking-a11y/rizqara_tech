import { useEffect, useState } from 'react';
import { API_URL, apiRequest } from './api';

export type Offer = {
    id: string; slug?: string; title: string; title_bn?: string; badge: string; badge_bn?: string;
    description: string; description_bn?: string; includes?: string; includes_bn?: string;
    image?: string; tone?: string; startsOn?: string; endsOn: string; popup?: boolean; isActive?: boolean;
};

export const offerPath = (offer: Offer) => `/offers/${offer.slug || offer.id}`;
export const dhakaToday = () => new Date(Date.now() + 6 * 3600000).toISOString().slice(0, 10);
/** Whole days left after today; 0 means today is the last day. */
export const daysLeft = (offer: Offer) => Math.round((Date.parse(offer.endsOn) - Date.parse(dhakaToday())) / 86400000);
export const offerLines = (value?: string) => (value || '').split('\n').map(line => line.trim()).filter(Boolean);
export const timeLeft = (offer: Offer, bn: boolean) => {
    const days = daysLeft(offer);
    if (days <= 0) return bn ? 'আজই শেষ দিন' : 'Last day today';
    if (bn) return `আর ${days.toLocaleString('bn-BD')} দিন বাকি`;
    return days === 1 ? '1 day left' : `${days} days left`;
};
export const lastDate = (offer: Offer, bn: boolean) =>
    new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(offer.endsOn));

let request: Promise<Offer[]> | undefined, askedAt = 0;
function loadOffers() {
    if (!request || Date.now() - askedAt > 60000) {
        askedAt = Date.now();
        request = apiRequest('offers/live').then(response => response.json()).catch(error => { request = undefined; throw error; });
    }
    return request;
}

/** Offers running now. Every part of the site shares one request. */
export function useOffers(enabled = true) {
    const [offers, setOffers] = useState<Offer[]>([]);
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
    useEffect(() => {
        if (!enabled) return;
        let current = true;
        loadOffers().then(list => { if (current) { setOffers(list); setStatus('ready'); } }).catch(() => { if (current) setStatus('error'); });
        return () => { current = false; };
    }, [enabled]);
    return { offers, status };
}

const names: Record<string, string> = { facebook: 'Facebook', instagram: 'Instagram', whatsapp: 'WhatsApp', linkedin: 'LinkedIn', youtube: 'YouTube', google: 'Google', other: 'Website' };
export const sourceName = (source: string) => names[source] || names.other;

let arrivedFrom = 'other';
/** Notes where this visit came from: the ?from= in a shared link, or else the site that linked here. Kept only while the page is open. */
export function noteSource() {
    const from = new URLSearchParams(window.location.search).get('from')?.toLowerCase();
    if (from && names[from]) { arrivedFrom = from; return; }
    let host = '';
    try { host = new URL(document.referrer).hostname; } catch { /* Opened directly. */ }
    const site = Object.keys(names).find(name => new RegExp(`(^|\\.)${name}\\.`).test(host));
    if (site) arrivedFrom = site;
    else if (host === 't.co' || host === 'lnkd.in') arrivedFrom = host === 'lnkd.in' ? 'linkedin' : 'other';
    else if (host === 'youtu.be') arrivedFrom = 'youtube';
}

export function countOffer(offer: Offer, action: 'view' | 'claim') {
    void fetch(`${API_URL}/offers/${encodeURIComponent(offer.id)}/count`, {
        method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ source: arrivedFrom, action }),
    }).catch(() => { /* Counting must not interrupt the visitor. */ });
}

export function claimLink(offer: Offer, bn: boolean) {
    const title = (bn && offer.title_bn) || offer.title;
    const badge = (bn && offer.badge_bn) || offer.badge;
    const via = sourceName(arrivedFrom);
    return 'https://wa.me/8801343042761?text=' + encodeURIComponent(bn
        ? `হ্যালো RizQara Tech, আমি এই অফারটা নিতে চাই: ${title} (${badge})। দেখেছি: ${via}।`
        : `Hello RizQara Tech, I would like this offer: ${title} (${badge}). Seen on: ${via}.`);
}
