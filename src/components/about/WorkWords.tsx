import { useEffect, useRef, useState, type CSSProperties } from 'react';
import '../../styles/about-page.css';

/** Our own words about how we work. Client quotes belong in the reviews, with their names. */
const words = [
  { colour: '#6d3fe0', en: 'We listen first. Then we decide together what to build.', bn: 'আগে শুনি। তারপর একসাথে ঠিক করি, কী বানাবো।' },
  { colour: '#d6336c', en: 'You see every screen before any code is written.', bn: 'কোড লেখার আগেই আপনি প্রতিটা স্ক্রিন দেখেন।' },
  { colour: '#d9480f', en: 'We build each project the way the client describes it.', bn: 'ক্লায়েন্ট যেভাবে বলেন, প্রজেক্ট সেভাবেই বানাই।' },
  { colour: '#a87400', en: 'No guessing, no chaos, no surprises.', bn: 'অনুমান নেই, এলোমেলো নেই, হঠাৎ চমকও নেই।' },
  { colour: '#17794c', en: 'When you need a new feature, we add it.', bn: 'নতুন ফিচার দরকার হলে, আমরা যোগ করি।' },
  { colour: '#1f5fc9', en: 'After launch we stay, for fixes, updates and new ideas.', bn: 'লাইভের পরেও থাকি। সমস্যা, আপডেট আর নতুন ভাবনায়।' },
];
const radius = 200;

/** Words that ride a large letter C. Scrolling turns the wheel; on a phone they slide sideways instead. */
export function WorkWords({ bn }: { bn: boolean }) {
  const section = useRef<HTMLElement>(null);
  const row = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const sideways = () => !!row.current && row.current.scrollWidth > row.current.clientWidth + 4;

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      if (!section.current || !row.current) return;
      const share = sideways()
        ? row.current.scrollLeft / (row.current.scrollWidth - row.current.clientWidth)
        : -section.current.getBoundingClientRect().top / Math.max(1, section.current.offsetHeight - window.innerHeight);
      const step = sideways() ? share * (words.length - 1) : share * words.length - .5;
      setActive(Math.min(words.length - 1, Math.max(0, Math.round(step))));
    };
    const later = () => { frame ||= requestAnimationFrame(read); };
    const list = row.current;
    window.addEventListener('scroll', later, { passive: true });
    window.addEventListener('resize', later);
    list?.addEventListener('scroll', later, { passive: true });
    read();
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', later); window.removeEventListener('resize', later); list?.removeEventListener('scroll', later); };
  }, []);

  const go = (index: number) => {
    if (!section.current || !row.current) return;
    const behavior: ScrollBehavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    if (sideways()) return row.current.scrollTo({ left: index / (words.length - 1) * (row.current.scrollWidth - row.current.clientWidth), behavior });
    const top = section.current.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (index + .5) / words.length * (section.current.offsetHeight - window.innerHeight), behavior });
  };

  return (
    <section className="rq-words" ref={section} aria-labelledby="work-words" style={{ '--now': words[active].colour } as CSSProperties}>
      <div className="rq-words-stage">
        <h2 id="work-words">{bn ? 'আমরা যেভাবে কাজ করি' : 'How we work, in our words'}</h2>
        <div className="rq-words-c">
          <svg viewBox="-240 -240 480 480" aria-hidden="true" focusable="false">
            <defs><linearGradient id="rq-c" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#6d3fe0" /><stop offset=".25" stopColor="#d6336c" /><stop offset=".5" stopColor="#f0782c" /><stop offset=".72" stopColor="#f2b632" /><stop offset="1" stopColor="#22a06b" /></linearGradient></defs>
            <path d="M128.6-153.200A200 200 0 1 0 128.6 153.200" fill="none" stroke="url(#rq-c)" strokeWidth="30" strokeLinecap="round" />
          </svg>
          {words.map((word, index) => {
            const angle = 180 - (index - active) * 34;
            return (
              <button key={word.en} type="button" aria-label={`${bn ? 'উক্তি' : 'Quote'} ${index + 1}`} aria-current={index === active || undefined} onClick={() => go(index)}
                style={{ '--turn': `${angle}deg`, '--dot': word.colour, '--r': `${radius / 480 * 100}cqw`, visibility: Math.abs(index - active) > 3 ? 'hidden' : undefined } as CSSProperties}>
                <span>{(index + 1).toLocaleString(bn ? 'bn-BD' : 'en')}</span>
              </button>
            );
          })}
        </div>
        <ol ref={row}>
          {words.map((word, index) => (
            <li key={word.en} data-on={index === active || undefined} style={{ '--dot': word.colour } as CSSProperties}><p>{bn ? word.bn : word.en}</p></li>
          ))}
        </ol>
      </div>
    </section>
  );
}
