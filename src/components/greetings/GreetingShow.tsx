import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { Greeting } from '../../utils/greetings';
import { GreetingCard } from './GreetingCard';
import { dissolve } from './particles';

/**
 * Shows a greeting over the page for a few seconds. The page behind stays usable. It goes away by itself,
 * with the close button or Escape, or when the visitor starts to scroll. Pointing at it keeps it open.
 */
export default function GreetingShow({ greeting, bn, onDone, preview = false }: { greeting: Greeting; bn: boolean; onDone: () => void; preview?: boolean }) {
    const [leaving, setLeaving] = useState(false);
    const card = useRef<HTMLElement>(null), bar = useRef<HTMLElement>(null), dust = useRef<HTMLCanvasElement>(null);
    const held = useRef(false), done = useRef(onDone);
    done.current = onDone;
    const total = Math.min(20, Math.max(4, greeting.seconds || 8)) * 1000;

    useEffect(() => {
        if (leaving) return;
        const start = window.scrollY;
        let handle = 0, before = 0, spent = 0;
        const loop = (now: number) => {
            if (before && !held.current) spent += Math.min(now - before, 100); // Time in another tab does not count.
            before = now;
            if (bar.current) bar.current.style.transform = `scaleX(${Math.max(0, 1 - spent / total)})`;
            if (spent >= total) setLeaving(true); else handle = requestAnimationFrame(loop);
        };
        handle = requestAnimationFrame(loop);
        const key = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.stopImmediatePropagation(); setLeaving(true); } };
        const scroll = () => { if (Math.abs(window.scrollY - start) > 240) setLeaving(true); };
        window.addEventListener('keydown', key, true);
        if (!preview) window.addEventListener('scroll', scroll, { passive: true });
        return () => { cancelAnimationFrame(handle); window.removeEventListener('keydown', key, true); window.removeEventListener('scroll', scroll); };
    }, [leaving, total, preview]);

    useEffect(() => {
        if (!leaving) return;
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const stop = !calm && dust.current && card.current && dissolve(dust.current, card.current.getBoundingClientRect(),
            greeting.scene === 'flag' ? ['#0f7a52', '#e23a45', '#bfe8d3'] : greeting.scene === 'eid' ? ['#ffdf94', '#e8b84f', '#2f7d78'] : ['#ffd27a', '#c2404b', '#7a1420', '#f0a79b']);
        const timer = setTimeout(() => done.current(), calm ? 250 : 1400);
        return () => { clearTimeout(timer); if (stop) stop(); };
    }, [leaving, greeting.scene]);

    return (
        <div className="rq-greet-stage" data-leaving={leaving || undefined} data-preview={preview || undefined}>
            <aside ref={card} aria-label={bn ? 'শুভেচ্ছা' : 'Greeting'} onPointerEnter={event => { held.current = event.pointerType === 'mouse'; }} onPointerLeave={() => { held.current = false; }}
                onFocus={() => { held.current = true; }} onBlur={() => { held.current = false; }}>
                <GreetingCard greeting={greeting} bn={bn} />
                <button type="button" onClick={() => setLeaving(true)} aria-label={bn ? 'শুভেচ্ছা বন্ধ করুন' : 'Close the greeting'}><X size={20} aria-hidden="true" /></button>
                <i ref={bar} aria-hidden="true" />
            </aside>
            <canvas ref={dust} aria-hidden="true" />
        </div>
    );
}
