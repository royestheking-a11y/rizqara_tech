import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { inBangla, type Greeting, type Scene } from '../../utils/greetings';
import { confetti, fireworks, petals } from './particles';
import '../../styles/greetings.css';

const effects: Partial<Record<Scene, (canvas: HTMLCanvasElement) => () => void>> = { 'new-year': fireworks, 'language-day': petals, celebration: confetti };
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// [left, width, height] of each building, in a drawing 800 wide.
const far = [[0, 62, 92], [58, 46, 128], [110, 70, 80], [186, 40, 142], [232, 74, 104], [312, 52, 74], [372, 66, 116], [444, 44, 88], [494, 72, 136], [572, 50, 96], [628, 64, 122], [698, 44, 84], [746, 60, 110]];
const near = [[-6, 78, 58], [80, 54, 86], [142, 84, 46], [236, 48, 72], [292, 92, 40], [392, 58, 66], [458, 80, 44], [546, 46, 80], [600, 86, 50], [694, 52, 74], [750, 60, 48]];
const City = () => <svg className="rq-greet-city" viewBox="0 0 800 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <g fill="#4a0a18">{far.map(([x, w, h]) => <rect key={x} x={x} y={170 - h} width={w} height={h} rx="3" />)}<path d="M205 28V8M531 34V10M656 48V26" stroke="#4a0a18" strokeWidth="3" /></g>
    <g fill="#ffc978">{far.flatMap(([x, w, h], b) => Array.from({ length: Math.floor(h / 17) * Math.floor(w / 15) }, (_, i) => i).filter(i => (i * 7 + b * 5) % 6 === 0).map(i => {
        const across = Math.floor(w / 15);
        return <rect key={`${b}-${i}`} x={x + 7 + i % across * 14} y={170 - h + 10 + Math.floor(i / across) * 16} width="5" height="7" rx="1" opacity={.35 + (i * 3 + b) % 5 * .13} />;
    }))}</g>
    <g fill="#23030b">{near.map(([x, w, h]) => <rect key={x} x={x} y={170 - h} width={w} height={h} rx="3" />)}</g>
    <g fill="#ffdf9e">{near.flatMap(([x, w, h], b) => [0, 1, 2].filter(i => (i + b) % 3 !== 1 && w > 50 - i * 4).map(i => <rect key={`${b}${i}`} x={x + 12 + i * 17} y={170 - h + 12 + (i + b) % 2 * 15} width="6" height="8" rx="1" opacity=".75" />))}</g>
</svg>;

/** The Shaheed Minar: a tall bowed column in the middle, two shorter ones on each side, and the red sun behind. */
const Minar = () => {
    const frame = (x: number, w: number, top: number, bars: number) => <g key={x}>
        <path d={`M${x} 250V${top}H${x + w}V250`} fill="none" strokeWidth="8" />
        {Array.from({ length: bars }, (_, i) => <path key={i} d={`M${x + w / (bars + 1) * (i + 1)} 250V${top}`} strokeWidth="3" />)}
    </g>;
    return <svg className="rq-greet-minar" viewBox="0 0 520 280" aria-hidden="true">
        <circle className="rq-greet-sun" cx="260" cy="118" r="92" fill="#d4202f" />
        <g stroke="#f6ece6" strokeLinejoin="round" fill="none">
            {frame(52, 58, 138, 2)}{frame(130, 62, 104, 2)}{frame(328, 62, 104, 2)}{frame(410, 58, 138, 2)}
            <path d="M214 250V92L206 34H314L306 92V250M214 92H306" strokeWidth="8" />
            <path d="M237 250V92L233 34M260 250V34M283 250V92L287 34" strokeWidth="3" />
        </g>
        <path d="M22 254H498V262H22ZM0 266H520V276H0Z" fill="#f6ece6" />
    </svg>;
};

const Flag = () => <>
    <div className="rq-greet-redsun" />
    <svg className="rq-greet-waves" viewBox="0 0 1600 300" preserveAspectRatio="none" aria-hidden="true">
        {[['#0f7a52', 60], ['#0a6343', 116], ['#064a32', 176]].map(([fill, y], i) => <path key={fill} style={{ animationDelay: `${-i * 2.6}s`, animationDuration: `${11 + i * 3}s` }} fill={fill as string}
            d={`M0 ${y}C133 ${+y - 52} 267 ${+y - 52} 400 ${y}S667 ${+y + 52} 800 ${y}S1067 ${+y - 52} 1200 ${y}S1467 ${+y + 52} 1600 ${y}V300H0Z`} />)}
    </svg>
</>;

const Night = () => <>
    <svg className="rq-greet-sky" viewBox="0 0 800 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {Array.from({ length: 44 }, (_, i) => <circle key={i} className="rq-greet-star" style={{ animationDelay: `${i % 9 * -.5}s` }} cx={i * 197 % 800} cy={i * 131 % 330} r={1 + i % 3 * .6} fill="#ffeec2" />)}
        <mask id="rq-moon"><rect width="800" height="480" /><circle cx="532" cy="112" r="50" fill="#fff" /><circle cx="554" cy="99" r="43" fill="#000" /></mask>
        <circle cx="532" cy="112" r="82" fill="#ffdf94" opacity=".1" /><rect width="800" height="480" fill="#ffdf94" mask="url(#rq-moon)" />
        <g fill="#0a2b2b"><path d="M0 480V424H70V396Q110 340 150 396V424H210V380H222V330L231 306 240 330V380H252V424H300V388Q400 268 500 388V424H548V380H560V330L569 306 578 330V380H590V424H650V396Q690 340 730 396V424H800V480Z" /><path d="M399 328V296" stroke="#0a2b2b" strokeWidth="4" /></g>
    </svg>
    {[[9, 74, 0], [21, 34, -1.4], [84, 118, -.7]].map(([left, length, delay]) => <svg key={left} className="rq-greet-lantern" style={{ left: `${left}%`, animationDelay: `${delay}s` }} width="54" height={length + 96} viewBox={`0 0 54 ${length + 96}`} aria-hidden="true">
        <path d={`M27 0V${length}`} stroke="#e8c67a" strokeWidth="1.6" />
        <g transform={`translate(0 ${length})`}><path d="M17 12Q27-4 37 12Z" fill="#e8b84f" /><path d="M11 22 17 12H37L43 22V58L37 68H17L11 58Z" fill="#e8b84f" /><path d="M17 26Q27 12 37 26V56H17Z" fill="#fff0bd" /><path d="M27 20V56M17 40H37" stroke="#e8b84f" strokeWidth="2" /><path d="M27 68V84" stroke="#e8b84f" strokeWidth="3" /></g>
    </svg>)}
</>;

const backdrops: Record<Scene, () => ReactNode> = { 'new-year': City, 'language-day': Minar, flag: Flag, eid: Night, celebration: () => null };

/** Large figures. A year rolls over from the year before it. */
function Highlight({ value, bn, roll }: { value: string; bn: boolean; roll: boolean }) {
    const show = (text: string) => bn ? inBangla(text) : text;
    const old = roll && /^\d{4}$/.test(value) ? String(+value - 1) : '';
    return <p className="rq-greet-big"><span className="sr-only">{show(value)}</span>
        <span aria-hidden="true">{[...value].map((digit, i) => <span key={i} className="rq-greet-digit" style={{ '--i': i } as CSSProperties}>
            {old && old[i] !== digit ? <span className="rq-greet-roll"><b>{show(old[i])}</b><b>{show(digit)}</b></span> : <b>{show(digit)}</b>}
        </span>)}</span>
    </p>;
}

/** Phones can use their own wider or larger letters. Makes the figures, then all the words, just small enough for the card. */
function fitWords(words: HTMLElement) {
    const figures = words.querySelector<HTMLElement>('.rq-greet-big > [aria-hidden]');
    let big = 1, all = 1;
    const apply = () => { words.style.setProperty('--fit-big', String(big)); words.style.setProperty('--fit', String(all)); };
    // offsetTop and offsetHeight ignore the entrance animation.
    const tooTall = () => {
        const last = words.lastElementChild as HTMLElement | null, first = words.firstElementChild as HTMLElement | null;
        return Boolean(last && first) && (last!.offsetTop + last!.offsetHeight > words.clientHeight * .96 || first!.offsetTop < 0);
    };
    apply();
    if (figures) {
        const { paddingLeft, paddingRight } = getComputedStyle(words);
        const room = words.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
        if (figures.offsetWidth > room) { big = room / figures.offsetWidth; apply(); }
        while (tooTall() && big > .6) { big -= .05; apply(); }
    }
    while (tooTall() && all > .6) { all -= .04; apply(); }
}

/** One greeting picture with its words. It fills the box it is placed in. */
export function GreetingCard({ greeting, bn }: { greeting: Greeting; bn: boolean }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const words = useRef<HTMLDivElement>(null);
    const { scene } = greeting;
    useEffect(() => {
        const effect = effects[scene];
        if (canvas.current && effect && !calm()) return effect(canvas.current);
    }, [scene]);
    useLayoutEffect(() => {
        const box = words.current;
        if (!box) return;
        const fit = () => fitWords(box);
        fit();
        const watch = new ResizeObserver(fit);
        watch.observe(box);
        // Letters that arrive late have another width.
        document.fonts?.addEventListener('loadingdone', fit);
        return () => { watch.disconnect(); document.fonts?.removeEventListener('loadingdone', fit); };
    });
    const Backdrop = backdrops[scene] || backdrops.celebration;
    const message = (bn && greeting.message_bn) || greeting.message;
    return (
        <div className="rq-greet" data-scene={scene} lang={bn ? 'bn' : 'en'}>
            <Backdrop />
            <canvas ref={canvas} aria-hidden="true" />
            <div ref={words} className="rq-greet-words">
                <p className="rq-greet-title">{(bn && greeting.title_bn) || greeting.title}</p>
                {greeting.highlight && <Highlight key={greeting.highlight + bn} value={greeting.highlight} bn={bn} roll={scene === 'new-year'} />}
                {message && <p className="rq-greet-message">{message}</p>}
            </div>
        </div>
    );
}
