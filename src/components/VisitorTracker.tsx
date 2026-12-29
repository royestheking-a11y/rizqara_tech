import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { recordAction, recordTime, recordView } from '../utils/visit';

const contactActions: [RegExp, string][] = [[/^https:\/\/(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\//, 'whatsapp_clicked'], [/^tel:/, 'phone_clicked'], [/^mailto:/, 'email_clicked']];

/** Counts pages, reading time and contact clicks, and only for visitors who allowed analytics. */
export function VisitorTracker() {
    const { pathname } = useLocation();

    useEffect(() => {
        let view: ReturnType<typeof recordView> = null;
        let total = 0;
        let since = 0;
        const visible = () => document.visibilityState === 'visible';
        const record = () => {
            if (view) return;
            view = recordView(pathname);
            if (view) since = visible() ? performance.now() : 0;
        };
        const report = () => {
            if (!view) return;
            if (since) total += performance.now() - since;
            since = 0;
            recordTime(view, Math.round(total / 1000));
        };
        const onVisibility = () => { if (visible()) since = performance.now(); else report(); };
        const timer = setTimeout(record, 250);
        window.addEventListener('rizqara-consent-change', record);
        window.addEventListener('pagehide', report);
        document.addEventListener('visibilitychange', onVisibility);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('rizqara-consent-change', record);
            window.removeEventListener('pagehide', report);
            document.removeEventListener('visibilitychange', onVisibility);
            report();
        };
    }, [pathname]);

    useEffect(() => {
        const onClick = (event: MouseEvent) => {
            const href = (event.target as Element | null)?.closest?.('a[href]')?.getAttribute('href') || '';
            const action = contactActions.find(([pattern]) => pattern.test(href))?.[1];
            if (action) recordAction(action);
        };
        document.addEventListener('click', onClick, true);
        return () => document.removeEventListener('click', onClick, true);
    }, []);
    return null;
}
