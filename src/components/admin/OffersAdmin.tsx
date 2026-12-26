import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { apiRequest } from '../../utils/api';
import { dhakaToday, lastDate, offerPath, sourceName, type Offer } from '../../utils/offers';
import { AdminInput, AdminTextArea } from '../AdminComponents';
import { OfferCard } from '../offers/OffersPage';
import { ImageUploader } from './ImageUploader';

type Count = { offer: string; source: string; views: number; claims: number };
const tones = [['maroon', '#6b0d18'], ['violet', '#7a52e6'], ['gold', '#f7b94a'], ['blue', '#3f86ea'], ['green', '#2f9f70'], ['rose', '#dd5480']];

export function useOfferCounts(open: boolean) {
    const [counts, setCounts] = useState<Count[]>([]);
    useEffect(() => {
        if (!open) return;
        const controller = new AbortController();
        apiRequest('offers/results', { signal: controller.signal }).then(response => response.json()).then(setCounts)
            .catch(() => { if (!controller.signal.aborted) toast.error('Could not load the offer results'); });
        return () => controller.abort();
    }, [open]);
    return counts;
}

export function OfferRow({ offer, counts, bn }: { offer: Offer; counts: Count[]; bn: boolean }) {
    const today = dhakaToday();
    const state = !offer.isActive ? 'off' : offer.endsOn < today ? 'ended' : offer.startsOn && offer.startsOn > today ? 'waiting' : 'live';
    const words = bn ? { off: 'বন্ধ', ended: 'মেয়াদ শেষ', waiting: 'শুরু হয়নি', live: 'চলছে' } : { off: 'Off', ended: 'Ended', waiting: 'Not started', live: 'Live' };
    const rows = counts.filter(count => count.offer === offer.id).sort((a, b) => b.claims - a.claims || b.views - a.views);
    const number = (value: number) => value.toLocaleString(bn ? 'bn-BD' : 'en');
    const copy = async (source: string) => {
        try {
            await navigator.clipboard.writeText(`https://www.rizqara.tech${offerPath(offer)}?from=${source}`);
            toast.success(bn ? `${sourceName(source)}-এর লিংক কপি হয়েছে` : `${sourceName(source)} link copied`);
        } catch { toast.error(bn ? 'লিংক কপি করা যায়নি' : 'The link could not be copied'); }
    };
    return (
        <div className="rq-offer-row">
            <div>
                <h3>{(bn && offer.title_bn) || offer.title}</h3>
                <b data-state={state}>{words[state]}</b>
                <b>{(bn && offer.badge_bn) || offer.badge}</b>
                {offer.popup && <b>{bn ? 'পপআপে আছে' : 'In the popup'}</b>}
                <span>{bn ? 'শেষ' : 'Ends'} {lastDate(offer, bn)}</span>
            </div>
            {state === 'live' && <div>
                <span>{bn ? 'পোস্টে দেওয়ার লিংক:' : 'Link for your post:'}</span>
                {['facebook', 'instagram', 'whatsapp', 'linkedin'].map(source => <button key={source} type="button" onClick={() => void copy(source)}>{sourceName(source)}</button>)}
            </div>}
            {rows.length > 0 ? <table>
                <thead><tr><th>{bn ? 'কোথা থেকে' : 'Came from'}</th><th>{bn ? 'দেখেছে' : 'Saw it'}</th><th>{bn ? 'WhatsApp চেপেছে' : 'Tapped WhatsApp'}</th></tr></thead>
                <tbody>{rows.map(row => <tr key={row.source}><td>{row.source === 'other' ? (bn ? 'সরাসরি বা অন্য জায়গা' : 'Directly or elsewhere') : sourceName(row.source)}</td><td>{number(row.views)}</td><td>{number(row.claims)}</td></tr>)}</tbody>
            </table> : state === 'live' && <span>{bn ? 'এখনো কেউ দেখেনি।' : 'Nobody has seen it yet.'}</span>}
        </div>
    );
}

const blank: Offer = { id: 'new', title: '', badge: '', description: '', endsOn: '', tone: 'maroon' };

export function OfferFields({ offer, bn, onUploadStart, onUploadEnd }: { offer: Offer | null; bn: boolean; onUploadStart: () => void; onUploadEnd: () => void }) {
    const [draft, setDraft] = useState<Offer>(offer || blank);
    const [missing, setMissing] = useState('');
    const root = useRef<HTMLDivElement>(null);
    const read = () => {
        setMissing('');
        const form = root.current?.closest('form');
        if (form) setDraft(current => ({ ...current, ...Object.fromEntries([...new FormData(form)].filter(([key, value]) => key !== 'image' && typeof value === 'string')) }));
    };
    // The browser points at one empty field in small print; this names every one that stopped the save.
    const explain = () => {
        const names = [...(root.current?.querySelectorAll<HTMLInputElement>('input:invalid, textarea:invalid') || [])].map(field => field.labels?.[0]?.textContent?.trim() || field.name);
        setMissing(names.join(', '));
    };
    return (
        <div className="rq-offer-form" ref={root} onInput={read} onInvalidCapture={explain}>
            {missing && <p className="rq-offer-missing" role="alert">{bn ? 'সেভ হয়নি। এই ঘরগুলো পূরণ করুন: ' : 'Not saved. Please fill in: '}{missing}</p>}
            <div>
                <div className="rq-offer-pair">
                    <AdminInput name="title" label={bn ? 'অফারের নাম (ইংরেজি)' : 'Offer name'} defaultValue={offer?.title} maxLength={140} placeholder="Business website" required />
                    <AdminInput name="title_bn" label={bn ? 'অফারের নাম (বাংলা)' : 'Offer name (Bengali)'} defaultValue={offer?.title_bn} maxLength={140} placeholder="ব্যবসার ওয়েবসাইট" />
                    <AdminInput name="badge" label={bn ? 'কী সুবিধা (ইংরেজি)' : 'Benefit, in a few words'} defaultValue={offer?.badge} maxLength={24} placeholder="20% off" required />
                    <AdminInput name="badge_bn" label={bn ? 'কী সুবিধা (বাংলা)' : 'Benefit (Bengali)'} defaultValue={offer?.badge_bn} maxLength={24} placeholder="২০% ছাড়" />
                    <AdminTextArea name="description" label={bn ? 'ছোট বিবরণ (ইংরেজি)' : 'Short description'} defaultValue={offer?.description} maxLength={600} rows={3} required />
                    <AdminTextArea name="description_bn" label={bn ? 'ছোট বিবরণ (বাংলা)' : 'Short description (Bengali)'} defaultValue={offer?.description_bn} maxLength={600} rows={3} />
                    <AdminTextArea name="includes" label={bn ? 'কী কী পাবে, এক লাইনে একটা (ইংরেজি)' : 'What they get, one per line'} defaultValue={offer?.includes} maxLength={1500} rows={4} />
                    <AdminTextArea name="includes_bn" label={bn ? 'কী কী পাবে, এক লাইনে একটা (বাংলা)' : 'What they get, one per line (Bengali)'} defaultValue={offer?.includes_bn} maxLength={1500} rows={4} />
                    <AdminInput name="startsOn" type="date" label={bn ? 'শুরুর তারিখ (খালি রাখলে আজ থেকেই)' : 'First day (empty means now)'} defaultValue={offer?.startsOn} />
                    <AdminInput name="endsOn" type="date" label={bn ? 'শেষ তারিখ' : 'Last day'} defaultValue={offer?.endsOn} required />
                </div>
                <fieldset className="rq-offer-tones">
                    <legend>{bn ? 'রং' : 'Colour'}</legend>
                    <div>{tones.map(([tone, colour]) => <label key={tone}><input type="radio" name="tone" value={tone} aria-label={tone} defaultChecked={(offer?.tone || 'maroon') === tone} /><i style={{ background: colour }} /></label>)}</div>
                </fieldset>
                <ImageUploader label={bn ? 'ছবি (না দিলে রঙিন উপহারের ছবি থাকবে)' : 'Picture (a coloured gift is shown without one)'} defaultValue={offer?.image} aspectRatio={16 / 9}
                    onImageChange={image => setDraft(current => ({ ...current, image }))} onUploadStart={onUploadStart} onUploadEnd={onUploadEnd} />
                <label className="rq-offer-check"><input type="checkbox" name="isActive" defaultChecked={offer?.isActive} />
                    <span>{bn ? 'ওয়েবসাইটে দেখান' : 'Show on the website'}<small>{bn ? 'শেষ তারিখ পার হলে নিজে থেকেই সরে যাবে।' : 'It goes away by itself after the last day.'}</small></span></label>
                <label className="rq-offer-check"><input type="checkbox" name="popup" defaultChecked={offer?.popup} />
                    <span>{bn ? 'কোনার ছোট পপআপেও দেখান' : 'Also show in the small corner popup'}<small>{bn ? 'একাধিক অফারে দিলে যেটার মেয়াদ আগে শেষ, সেটা দেখাবে।' : 'With more than one, the offer ending first is shown.'}</small></span></label>
            </div>
            <div className="rq-offer-look">
                <span>{bn ? 'সাইটে যেমন দেখাবে' : 'How it will look'}</span>
                <OfferCard preview bn={bn} offer={{ ...draft, title: draft.title || (bn ? 'অফারের নাম' : 'Offer name'), badge: draft.badge || (bn ? 'সুবিধা' : 'Benefit') }} />
            </div>
        </div>
    );
}
