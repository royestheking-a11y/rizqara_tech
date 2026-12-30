import { lazy, Suspense, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { apiRequest } from '../../utils/api';
import { dhakaToday } from '../../utils/offers';
import type { Greeting } from '../../utils/greetings';

const load = () => import('./GreetingShow');
const GreetingShow = lazy(load);
const KEY = 'rizqara_greeting_seen';
// Nobody is interrupted while filling in a form or reading the terms.
const quiet = /^\/(admin|contact|estimate|build|careers|privacy-policy|terms-of-service)(\/|$)|\/register\/?$/;
const seenToday = (id: string) => { try { return localStorage.getItem(KEY) === `${id} ${dhakaToday()}`; } catch { return false; } };

/** Greets a visitor on a special day, once a day, soon after the first page has opened. */
export function SiteGreeting() {
    const bn = useData().language === 'bn';
    const { pathname } = useLocation();
    const [greeting, setGreeting] = useState<Greeting | null>(null);

    useEffect(() => {
        if (quiet.test(window.location.pathname)) return;
        let current = true;
        const ask = async () => {
            const found: Greeting | null = await (await apiRequest('greetings/live')).json();
            if (!found || !current || seenToday(found.id)) return;
            await load();
            // Too late to say hello if the answer was slow or the visitor is already reading.
            if (!current || performance.now() > 15000 || window.scrollY > 400 || quiet.test(window.location.pathname)) return;
            try { localStorage.setItem(KEY, `${found.id} ${dhakaToday()}`); } catch { /* It may be shown again on the next page load. */ }
            setGreeting(found);
        };
        const start = () => { timer = setTimeout(() => { ask().catch(() => { /* The site works without a greeting. */ }); }, 700); };
        let timer: ReturnType<typeof setTimeout>;
        if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
        return () => { current = false; clearTimeout(timer); window.removeEventListener('load', start); };
    }, []);

    // The cookie question waits until the greeting has gone.
    useEffect(() => {
        document.documentElement.toggleAttribute('data-greeting', Boolean(greeting));
        return () => document.documentElement.removeAttribute('data-greeting');
    }, [greeting]);

    if (!greeting || quiet.test(pathname)) return null;
    return <Suspense fallback={null}><GreetingShow greeting={greeting} bn={bn} onDone={() => setGreeting(null)} /></Suspense>;
}
