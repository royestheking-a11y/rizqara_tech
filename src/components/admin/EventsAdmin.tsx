import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone } from 'lucide-react';
import { AdminInput, AdminSelect, AdminTextArea } from '../AdminComponents';
import { EventCard } from '../events/EventCard';
import { canRegister, eventDate, eventModes, eventPath, eventTime, eventTypes, isOver, type EventRegistration, type SiteEvent } from '../../utils/events';
import { ImageUploader } from './ImageUploader';
import { VisitorJourney } from './VisitorJourney';
import '../../styles/offers.css';

export function EventRow({ event, registrations, bn, onOpen }: { event: SiteEvent; registrations: EventRegistration[]; bn: boolean; onOpen: () => void }) {
    const people = registrations.filter(item => item.eventId === event.id).length;
    const state = !event.isActive ? 'off' : isOver(event) ? 'ended' : canRegister(event) ? 'live' : 'closed';
    const words = bn ? { off: 'সাইটে নেই', ended: 'শেষ হয়েছে', live: 'রেজিস্ট্রেশন চলছে', closed: 'রেজিস্ট্রেশন বন্ধ' } : { off: 'Hidden', ended: 'Finished', live: 'Registration open', closed: 'Registration closed' };
    return (
        <div className="rq-offer-row">
            <div>
                <h3>{(bn && event.title_bn) || event.title}</h3>
                <b data-state={state}>{words[state]}</b>
                <b>{bn ? eventTypes[event.type] || event.type : event.type}</b>
            </div>
            <div><span>{[eventDate(event, bn), eventTime(event, bn)].filter(Boolean).join(', ')}</span></div>
            <div>
                <button type="button" onClick={onOpen}>{bn ? `${people.toLocaleString('bn-BD')} জন রেজিস্ট্রেশন করেছেন` : `${people} registered`}</button>
                {event.isActive && <Link className="rq-event-view" to={eventPath(event)} target="_blank">{bn ? 'সাইটে দেখুন' : 'View on the site'}</Link>}
            </div>
        </div>
    );
}

const answers: Record<string, string> = { New: 'নতুন', Confirmed: 'নিশ্চিত', Attended: 'এসেছিলেন', Cancelled: 'বাতিল' };

export function RegistrationRow({ item, bn, onChange }: { item: EventRegistration; bn: boolean; onChange: (change: { read?: boolean; status?: string }) => void }) {
    return (
        <div className="rq-offer-row">
            <div>
                <h3>{item.name}</h3>
                {!item.read && <button type="button" onClick={() => onChange({ read: true })}>{bn ? 'নতুন, দেখা হয়েছে করুন' : 'New, mark as seen'}</button>}
                <span>{new Date(item.date).toLocaleString(bn ? 'bn-BD' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dhaka' })}</span>
            </div>
            <div><span>{bn ? 'ইভেন্ট:' : 'Event:'} <strong>{item.eventTitle}</strong></span></div>
            <div className="rq-event-contact">
                <a href={`mailto:${item.email}`}><Mail size={15} aria-hidden="true" />{item.email}</a>
                <a href={`tel:${item.phone.replace(/[^\d+]/g, '')}`}><Phone size={15} aria-hidden="true" />{item.phone}</a>
                {item.work && <span>{item.work}</span>}
            </div>
            {item.question && <p className="rq-event-question">{item.question}</p>}
            <div>
                <label>{bn ? 'অবস্থা' : 'Status'} <select value={item.status} onChange={event => onChange({ status: event.target.value, read: true })}>
                    {Object.keys(answers).map(value => <option key={value} value={value}>{bn ? answers[value] : value}</option>)}
                </select></label>
            </div>
            {item.visitor && <VisitorJourney visitor={item.visitor} />}
        </div>
    );
}

export function EventFields({ event, bn, onUploadStart, onUploadEnd }: { event: SiteEvent | null; bn: boolean; onUploadStart: () => void; onUploadEnd: () => void }) {
    const [draft, setDraft] = useState<SiteEvent>(event || { id: 'new', title: '', type: 'Webinar', description: '' });
    const [missing, setMissing] = useState('');
    const root = useRef<HTMLDivElement>(null);
    const read = () => {
        setMissing('');
        const form = root.current?.closest('form');
        if (!form) return;
        const data = new FormData(form);
        const words = Object.fromEntries([...data].filter(([key, value]) => key !== 'image' && typeof value === 'string'));
        setDraft(current => ({ ...current, ...words, finished: data.has('finished'), registrationOpen: data.has('registrationOpen') }));
    };
    const explain = () => setMissing([...(root.current?.querySelectorAll<HTMLInputElement>('input:invalid, textarea:invalid') || [])].map(field => field.labels?.[0]?.textContent?.trim() || field.name).join(', '));
    const input = (name: keyof SiteEvent, en: string, bangla: string, props: object = {}) => <AdminInput name={name} label={bn ? bangla : en} defaultValue={event?.[name]} {...props} />;
    const area = (name: keyof SiteEvent, en: string, bangla: string, props: object = {}) => <AdminTextArea name={name} label={bn ? bangla : en} defaultValue={event?.[name]} rows={3} {...props} />;
    const tick = (name: 'isActive' | 'registrationOpen' | 'finished', value: boolean, en: string, bangla: string, note?: [string, string]) => <label className="rq-offer-check">
        <input type="checkbox" name={name} defaultChecked={value} /><span>{bn ? bangla : en}{note && <small>{bn ? note[1] : note[0]}</small>}</span></label>;
    return (
        <div className="rq-offer-form" ref={root} onInput={read} onInvalidCapture={explain}>
            {missing && <p className="rq-offer-missing" role="alert">{bn ? 'সেভ হয়নি। এই ঘরগুলো পূরণ করুন: ' : 'Not saved. Please fill in: '}{missing}</p>}
            <div>
                <div className="rq-offer-pair">
                    {input('title', 'Event name', 'ইভেন্টের নাম (ইংরেজি)', { maxLength: 140, required: true })}
                    {input('title_bn', 'Event name (Bengali)', 'ইভেন্টের নাম (বাংলা)', { maxLength: 140 })}
                    <AdminSelect name="type" label={bn ? 'ইভেন্টের ধরন' : 'Event type'} defaultValue={event?.type || 'Webinar'}>{Object.keys(eventTypes).map(type => <option key={type} value={type}>{bn ? eventTypes[type] : type}</option>)}</AdminSelect>
                    <AdminSelect name="mode" label={bn ? 'কীভাবে হবে' : 'How it is held'} defaultValue={event?.mode || ''}><option value="">{bn ? 'এখনো ঠিক হয়নি' : 'Not decided yet'}</option>{Object.keys(eventModes).map(mode => <option key={mode} value={mode}>{bn ? eventModes[mode] : mode}</option>)}</AdminSelect>
                    {input('startsOn', 'First day (empty shows “coming soon”)', 'শুরুর তারিখ (খালি রাখলে “শিগগিরই”)', { type: 'date' })}
                    {input('endsOn', 'Last day', 'শেষ তারিখ', { type: 'date' })}
                    {input('startTime', 'Start time (Bangladesh)', 'শুরুর সময়', { type: 'time' })}
                    {input('endTime', 'End time (Bangladesh)', 'শেষের সময়', { type: 'time' })}
                    {input('venue', 'Place or platform', 'জায়গা বা প্ল্যাটফর্ম', { maxLength: 300, placeholder: 'Google Meet' })}
                    {input('speaker', 'Speaker', 'বক্তা', { maxLength: 200 })}
                    {input('fee', 'Fee', 'ফি', { maxLength: 60 })}
                    <span />
                    {area('description', 'Short description', 'ছোট বিবরণ (ইংরেজি)', { maxLength: 300, required: true })}
                    {area('description_bn', 'Short description (Bengali)', 'ছোট বিবরণ (বাংলা)', { maxLength: 300 })}
                    {area('details', 'Full description', 'বিস্তারিত (ইংরেজি)', { maxLength: 6000, rows: 7 })}
                    {area('details_bn', 'Full description (Bengali)', 'বিস্তারিত (বাংলা)', { maxLength: 6000, rows: 7 })}
                    {area('topics', 'Topics, one per line', 'আলোচনার বিষয়, এক লাইনে একটা (ইংরেজি)', { maxLength: 2000, rows: 5 })}
                    {area('topics_bn', 'Topics, one per line (Bengali)', 'আলোচনার বিষয়, এক লাইনে একটা (বাংলা)', { maxLength: 2000, rows: 5 })}
                    {input('audience', 'Who it is for', 'কার জন্য (ইংরেজি)', { maxLength: 300 })}
                    {input('audience_bn', 'Who it is for (Bengali)', 'কার জন্য (বাংলা)', { maxLength: 300 })}
                </div>
                <ImageUploader label={bn ? 'ছবি' : 'Picture'} defaultValue={event?.image} aspectRatio={16 / 9}
                    onImageChange={image => setDraft(current => ({ ...current, image }))} onUploadStart={onUploadStart} onUploadEnd={onUploadEnd} />
                {tick('isActive', event ? Boolean(event.isActive) : true, 'Show on the website', 'ওয়েবসাইটে দেখান')}
                {tick('registrationOpen', event?.registrationOpen !== false, 'Take registrations', 'রেজিস্ট্রেশন চালু', ['It closes by itself after the last day.', 'শেষ তারিখ পার হলে নিজে থেকেই বন্ধ হবে।'])}
                {tick('finished', Boolean(event?.finished), 'This event has finished', 'ইভেন্টটা শেষ হয়ে গেছে', ['Moves it to past events.', '“আগের ইভেন্ট”-এ চলে যাবে।'])}
            </div>
            <div className="rq-offer-look">
                <span>{bn ? 'সাইটে যেমন দেখাবে' : 'How it will look'}</span>
                <EventCard preview bn={bn} event={{ ...draft, title: draft.title || (bn ? 'ইভেন্টের নাম' : 'Event name') }} />
            </div>
        </div>
    );
}
