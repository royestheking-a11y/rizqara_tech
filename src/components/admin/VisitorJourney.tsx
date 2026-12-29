import { useState } from 'react';
import { Route } from 'lucide-react';
import { apiRequest } from '../../utils/api';
import { useData } from '../../context/DataContext';
import { countryName, duration, visitWord } from './visitWords';

type Journey = { from?: string; country?: string; device?: string; browser?: string; language?: string; steps: { path: string; action?: string; seconds?: number; at: string }[] };

/** The visit behind a message: where the person came from and what they looked at. Loaded when it is opened. */
export function VisitorJourney({ visitor }: { visitor: string }) {
    const bn = useData().language === 'bn';
    const [journey, setJourney] = useState<Journey | null>(null);
    const [error, setError] = useState('');
    const load = () => {
        if (journey) return;
        setError('');
        apiRequest(`analytics/visitor/${visitor}`).then(response => response.json()).then(setJourney)
            .catch(() => setError(bn ? 'দেখানো গেল না। বন্ধ করে আবার খুলুন।' : 'Could not load this. Close it and open it again.'));
    };
    const facts = journey ? [
        [bn ? 'এসেছেন' : 'Came from', journey.from && visitWord(journey.from, bn)],
        [bn ? 'দেশ' : 'Country', journey.country && countryName(journey.country, bn)],
        [bn ? 'ডিভাইস' : 'Device', [journey.device, journey.browser].filter(Boolean).map(key => visitWord(key!, bn)).join(', ')],
        [bn ? 'ভাষা' : 'Language', journey.language && visitWord(journey.language, bn)],
    ].filter(([, value]) => value) : [];

    return (
        <details className="rq-admin-journey" onToggle={event => { if (event.currentTarget.open) load(); }}>
            <summary><Route size={15} aria-hidden="true" /> {bn ? 'ওয়েবসাইটে কী কী দেখেছেন' : 'What they did on the website'}</summary>
            {error ? <p role="alert">{error}</p>
                : !journey ? <p role="status">{bn ? 'খোঁজা হচ্ছে…' : 'Loading…'}</p>
                : !journey.steps.length ? <p>{bn ? 'এই ভিজিটের তথ্য আর নেই। ৯০ দিন পর তথ্য মুছে যায়।' : 'This visit is no longer stored. Visits are deleted after 90 days.'}</p>
                : <>
                    <dl>{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
                    <ol>
                        {journey.steps.map(step => (
                            <li key={step.at + step.path + (step.action || '')}>
                                <time dateTime={step.at}>{new Date(step.at).toLocaleString(bn ? 'bn-BD' : 'en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</time>
                                <span>{step.action ? <strong>{visitWord(step.action, bn)}</strong> : step.path}</span>
                                {step.seconds ? <small>{duration(step.seconds, bn)}</small> : null}
                            </li>
                        ))}
                    </ol>
                </>}
        </details>
    );
}
