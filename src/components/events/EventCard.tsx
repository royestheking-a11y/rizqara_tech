import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Clock, MapPin } from 'lucide-react';
import { canRegister, eventDate, eventModes, eventPath, eventTime, eventTypes, isOver, type SiteEvent } from '../../utils/events';
import '../../styles/events.css';

export function EventBadges({ event, bn }: { event: SiteEvent; bn: boolean }) {
    const over = isOver(event);
    return <p className="rq-event-badges">
        <span>{bn ? eventTypes[event.type] || event.type : event.type}</span>
        <span data-state={over ? 'over' : canRegister(event) ? 'open' : 'closed'}>{over ? (bn ? 'শেষ হয়েছে' : 'Finished')
            : canRegister(event) ? (bn ? 'রেজিস্ট্রেশন চলছে' : 'Registration open') : (bn ? 'রেজিস্ট্রেশন বন্ধ' : 'Registration closed')}</span>
    </p>;
}

export function EventFacts({ event, bn }: { event: SiteEvent; bn: boolean }) {
    const [day, time] = [eventDate(event, bn), eventTime(event, bn)];
    const place = [event.mode && (bn ? eventModes[event.mode] : event.mode), event.venue].filter(Boolean).join(', ');
    if (!day && !time && !place) return null;
    return <ul className="rq-event-facts">
        {day && <li><CalendarDays aria-hidden="true" />{day}</li>}
        {time && <li><Clock aria-hidden="true" />{time}</li>}
        {place && <li><MapPin aria-hidden="true" />{place}</li>}
    </ul>;
}

export function EventCard({ event, bn, preview = false }: { event: SiteEvent; bn: boolean; preview?: boolean }) {
    const title = (bn && event.title_bn) || event.title;
    return (
        <article className="rq-event-card" data-over={isOver(event) || undefined}>
            {event.image ? <img src={event.image} alt="" width="800" height="450" loading="lazy" decoding="async" /> : <div className="rq-event-blank"><CalendarDays aria-hidden="true" /></div>}
            <div>
                <EventBadges event={event} bn={bn} />
                <h3>{preview ? title : <Link to={eventPath(event)}>{title}</Link>}</h3>
                <p>{(bn && event.description_bn) || event.description}</p>
                <EventFacts event={event} bn={bn} />
                <span className="rq-event-more">{canRegister(event) ? (bn ? 'দেখুন ও রেজিস্ট্রেশন করুন' : 'See details and register') : (bn ? 'বিস্তারিত দেখুন' : 'See details')} <ArrowRight aria-hidden="true" /></span>
            </div>
        </article>
    );
}
