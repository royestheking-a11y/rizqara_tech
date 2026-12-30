import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, Check, CircleCheck } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { SEO } from '../SEO';
import { TwoTone } from '../TwoTone';
import { EventBadges, EventCard, EventFacts } from '../events/EventCard';
import { offerLines as lines } from '../../utils/offers';
import { canRegister, eventPath, eventSchema, isOver, register, useEvents, type SiteEvent } from '../../utils/events';
import '../../styles/events.css';

const SITE = 'https://www.rizqara.tech';
const shareImage = (event: SiteEvent) => event.image ? { image: new URL(event.image.replace(/^(\/images\/events\/.*)\.svg$/, '$1.jpg'), SITE).href } : {};
const pictureOf = (event: SiteEvent) => event.image ? <img src={event.image} alt="" width="1600" height="900" /> : <div className="rq-event-blank"><CalendarDays aria-hidden="true" /></div>;

function EventList({ events, bn }: { events: SiteEvent[]; bn: boolean }) {
    const coming = events.filter(event => !isOver(event)), past = events.filter(isOver);
    const [first, ...rest] = coming;
    return <>
        {first && <section className="rq-event-first" aria-labelledby="first-event">
            <Link to={eventPath(first)} tabIndex={-1} aria-hidden="true">{pictureOf(first)}</Link>
            <div>
                <EventBadges event={first} bn={bn} />
                <h2 id="first-event"><Link to={eventPath(first)}>{(bn && first.title_bn) || first.title}</Link></h2>
                <p>{(bn && first.description_bn) || first.description}</p>
                <EventFacts event={first} bn={bn} />
                <div className="rq-event-actions">
                    {canRegister(first) && <Link className="rq-event-button" to={eventPath(first) + '/register'}>{bn ? 'রেজিস্ট্রেশন করুন' : 'Register now'}</Link>}
                    <Link className="rq-event-more" to={eventPath(first)}>{bn ? 'বিস্তারিত দেখুন' : 'See details'} <ArrowRight aria-hidden="true" /></Link>
                </div>
            </div>
        </section>}
        {rest.length > 0 && <section className="rq-event-section" aria-labelledby="next-events">
            <h2 id="next-events" className="rq-title"><TwoTone text={bn ? 'এরপর যা আসছে' : 'Coming up next'} /></h2>
            <div className="rq-event-grid">{rest.map(event => <EventCard key={event.id} event={event} bn={bn} />)}</div>
        </section>}
        {past.length > 0 && <section className="rq-event-section" aria-labelledby="past-events">
            <h2 id="past-events" className="rq-title"><TwoTone text={bn ? 'আগের ইভেন্ট' : 'Past events'} /></h2>
            <div className="rq-event-grid">{past.map(event => <EventCard key={event.id} event={event} bn={bn} />)}</div>
        </section>}
    </>;
}

function EventDetail({ event, bn }: { event: SiteEvent; bn: boolean }) {
    const say = (en?: string, bangla?: string) => (bn && bangla) || en || '';
    const topics = lines(say(event.topics, event.topics_bn));
    const audience = say(event.audience, event.audience_bn);
    const open = canRegister(event);
    return <>
        <header className="rq-event-head">
            <div>
                <EventBadges event={event} bn={bn} />
                <h1><TwoTone text={say(event.title, event.title_bn)} /></h1>
                <p>{say(event.description, event.description_bn)}</p>
                <EventFacts event={event} bn={bn} />
            </div>
            {pictureOf(event)}
        </header>
        <div className="rq-event-body">
            <section aria-labelledby="about-event">
                <h2 id="about-event">{bn ? 'ইভেন্ট সম্পর্কে' : 'About this event'}</h2>
                {say(event.details, event.details_bn).split(/\n\s*\n/).filter(Boolean).map(part => <p key={part}>{part}</p>)}
                {topics.length > 0 && <><h2>{bn ? 'যা নিয়ে আলোচনা' : 'What it covers'}</h2>
                    <ul className="rq-event-topics">{topics.map(topic => <li key={topic}><Check aria-hidden="true" />{topic}</li>)}</ul></>}
            </section>
            <aside>
                {audience && <section><h2>{bn ? 'কার জন্য' : 'Who it is for'}</h2><p>{audience}</p></section>}
                {event.speaker && <section><h2>{bn ? 'বক্তা' : 'Speaker'}</h2><p>{event.speaker}</p></section>}
                {event.fee && <section><h2>{bn ? 'ফি' : 'Fee'}</h2><p>{event.fee}</p></section>}
            </aside>
        </div>
        <section className="rq-event-join" aria-labelledby="join-event">
            <div>
                <h2 id="join-event">{open ? (bn ? 'আপনার জায়গা রাখুন' : 'Save your place') : isOver(event) ? (bn ? 'এই ইভেন্ট শেষ হয়েছে' : 'This event has finished') : (bn ? 'রেজিস্ট্রেশন এখন বন্ধ' : 'Registration is closed')}</h2>
                <p>{open ? (bn ? 'ছোট একটা ফর্ম পূরণ করুন। যোগ দেওয়ার তথ্য আমরা জানিয়ে দেব।' : 'Fill in one short form. We will send you the details for joining.') : (bn ? 'সামনে যেগুলো আসছে সেগুলো দেখুন।' : 'Have a look at the ones that are coming up.')}</p>
            </div>
            <Link className="rq-event-button" to={open ? eventPath(event) + '/register' : '/events'}>{open ? (bn ? 'রেজিস্ট্রেশন করুন' : 'Register now') : (bn ? 'সব ইভেন্ট দেখুন' : 'See all events')}</Link>
        </section>
    </>;
}

function EventForm({ event, bn }: { event: SiteEvent; bn: boolean }) {
    const [state, setState] = useState<'form' | 'sending' | 'done'>('form');
    const [error, setError] = useState('');
    const done = useRef<HTMLHeadingElement>(null);
    useEffect(() => { if (state === 'done') done.current?.focus(); }, [state]);
    const send = async (submit: FormEvent<HTMLFormElement>) => {
        submit.preventDefault();
        if (state === 'sending') return;
        setState('sending'); setError('');
        try { await register(event, new FormData(submit.currentTarget)); setState('done'); }
        catch (problem) {
            setState('form');
            const status = (problem as { status?: number }).status;
            setError(status === 409 ? (bn ? 'এই ইভেন্টের রেজিস্ট্রেশন বন্ধ হয়ে গেছে।' : 'Registration for this event has closed.')
                : status === 400 ? (bn ? 'নাম, ইমেইল আর ফোন নম্বর ঠিক আছে কি না দেখুন।' : 'Please check your name, email and phone number.')
                : (bn ? 'পাঠানো যায়নি। একটু পরে আবার চেষ্টা করুন।' : 'It could not be sent. Please try again in a moment.'));
        }
    };
    const title = (bn && event.title_bn) || event.title;
    const field = (name: string, label: string, props: object = {}) => <label className="rq-event-field"><span>{label}</span><input name={name} {...props} /></label>;
    return (
        <div className="rq-event-register">
            <aside>
                {pictureOf(event)}
                <EventBadges event={event} bn={bn} />
                <h2>{title}</h2>
                <EventFacts event={event} bn={bn} />
            </aside>
            {state === 'done' ? <section className="rq-event-done">
                <CircleCheck aria-hidden="true" />
                <h1 ref={done} tabIndex={-1}>{bn ? 'আপনার রেজিস্ট্রেশন হয়েছে' : 'You are registered'}</h1>
                <p>{bn ? 'ধন্যবাদ। আপনার দেওয়া ইমেইল বা ফোনে আমরা ইভেন্টের তথ্য জানিয়ে দেব।' : 'Thank you. We will send the event details to the email or phone number you gave.'}</p>
                <Link className="rq-event-button" to="/events">{bn ? 'আরও ইভেন্ট দেখুন' : 'See more events'}</Link>
            </section> : !canRegister(event) ? <section className="rq-event-done">
                <CalendarDays aria-hidden="true" />
                <h1>{isOver(event) ? (bn ? 'এই ইভেন্ট শেষ হয়েছে' : 'This event has finished') : (bn ? 'রেজিস্ট্রেশন এখন বন্ধ' : 'Registration is closed')}</h1>
                <p>{bn ? 'এখানে আর রেজিস্ট্রেশন নেওয়া হচ্ছে না। সামনের ইভেন্টগুলো দেখুন।' : 'We are no longer taking registrations here. Have a look at the coming events.'}</p>
                <Link className="rq-event-button" to="/events">{bn ? 'সামনের ইভেন্ট দেখুন' : 'See coming events'}</Link>
            </section> : <form onSubmit={send}>
                <h1><TwoTone text={bn ? 'ইভেন্টে রেজিস্ট্রেশন' : 'Register for the event'} /></h1>
                {field('name', bn ? 'আপনার নাম' : 'Your name', { required: true, maxLength: 120, autoComplete: 'name' })}
                <div className="rq-event-pair">
                    {field('email', bn ? 'ইমেইল' : 'Email', { type: 'email', required: true, maxLength: 300, autoComplete: 'email' })}
                    {field('phone', bn ? 'ফোন বা WhatsApp' : 'Phone or WhatsApp', { type: 'tel', required: true, minLength: 6, maxLength: 40, autoComplete: 'tel' })}
                </div>
                {field('work', bn ? 'পেশা বা প্রতিষ্ঠান (না দিলেও চলবে)' : 'Work or organisation (optional)', { maxLength: 160, autoComplete: 'organization' })}
                <label className="rq-event-field"><span>{bn ? 'কোনো প্রশ্ন থাকলে লিখুন (না দিলেও চলবে)' : 'Any question for us (optional)'}</span><textarea name="question" rows={3} maxLength={1000} /></label>
                <input className="rq-event-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                {error && <p className="rq-event-error" role="alert">{error}</p>}
                <button className="rq-event-button" type="submit" disabled={state === 'sending'}>{state === 'sending' ? (bn ? 'পাঠানো হচ্ছে…' : 'Sending…') : (bn ? 'রেজিস্ট্রেশন পাঠান' : 'Send registration')}</button>
                <p className="rq-event-privacy">{bn ? <>এই তথ্য শুধু এই ইভেন্টের জন্য ব্যবহার হবে। <Link to="/privacy-policy">প্রাইভেসি পলিসি</Link></> : <>We use these details only for this event. <Link to="/privacy-policy">Privacy policy</Link></>}</p>
            </form>}
        </div>
    );
}

export function EventsPage() {
    const bn = useData().language === 'bn';
    const { slug } = useParams();
    const registering = useLocation().pathname.replace(/\/$/, '').endsWith('/register');
    const { events, status } = useEvents();
    const event = slug ? events.find(item => item.slug === slug || item.id === slug) : undefined;
    const schema = event && !registering ? eventSchema(event, SITE) : undefined;
    return (
        <main className="rq-events">
            <SEO
                title={event ? `${registering ? 'Register: ' : ''}${event.title} | RizQara Tech` : 'Technology and AI Events in Bangladesh | RizQara Tech'}
                description={event?.description || 'Webinars, workshops and seminars on AI, software and digital business by RizQara Tech. See the dates and register online.'}
                canonical={SITE + (event ? eventPath(event) : '/events')} noIndex={Boolean(slug) && status === 'ready' && !event}
                {...(event ? shareImage(event) : {})} {...(schema ? { schema } : {})} />
            {slug && <Link className="rq-event-more rq-event-back" to={event && registering ? eventPath(event) : '/events'}><ArrowLeft aria-hidden="true" /> {event && registering ? (bn ? 'ইভেন্টের পেজে ফিরুন' : 'Back to the event') : (bn ? 'সব ইভেন্ট' : 'All events')}</Link>}
            {!slug && <header className="rq-event-intro">
                <h1 className="rq-title"><TwoTone text={bn ? 'প্রযুক্তি ও এআই ইভেন্ট' : 'Technology and AI events'} /></h1>
                <p>{bn ? 'এআই, সফটওয়্যার আর ডিজিটাল ব্যবসা নিয়ে ওয়েবিনার, ওয়ার্কশপ ও সেমিনার। পছন্দেরটা বেছে রেজিস্ট্রেশন করুন।' : 'Webinars, workshops and seminars about AI, software and digital business. Pick one and register.'}</p>
            </header>}
            {event ? (registering ? <EventForm key={event.id} event={event} bn={bn} /> : <EventDetail event={event} bn={bn} />)
                : !slug && events.length > 0 ? <EventList events={events} bn={bn} />
                : <div className="rq-event-done" role="status">
                    <CalendarDays aria-hidden="true" />
                    <p>{status === 'loading' ? (bn ? 'ইভেন্ট লোড হচ্ছে…' : 'Loading events…')
                        : status === 'error' ? (bn ? 'ইভেন্ট আনা যায়নি। একটু পরে পেজটা আবার খুলুন।' : 'The events could not be loaded. Please open this page again shortly.')
                        : slug ? (bn ? 'এই ইভেন্টটা পাওয়া যায়নি।' : 'This event was not found.') : (bn ? 'এখন কোনো ইভেন্ট নেই। শিগগিরই নতুন তারিখ আসবে।' : 'There is no event right now. New dates will be added here.')}</p>
                </div>}
        </main>
    );
}
