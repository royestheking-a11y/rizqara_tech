import { picture as sized } from '../../utils/picture';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, ReactNode, TouchEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import '../../styles/project-book.css';

export type BookProject = {
  id: string; title: string; category: string; story: string; image: string; imageAlt: string;
  path: string; concept: boolean; features: string[]; tech: string[]; status?: string;
};

const useNarrow = () => {
  const query = '(max-width: 640px)';
  const [narrow, setNarrow] = useState(() => !import.meta.env.SSR && window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setNarrow(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return narrow;
};

function Face({ side, open, className = '', children }: { side: 'front' | 'back'; open: boolean; className?: string; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  // Only the pages facing the reader can be clicked, focused or read aloud.
  useEffect(() => { ref.current?.toggleAttribute('inert', !open); }, [open]);
  return <div ref={ref} className={`rq-book-face is-${side} ${className}`}>{children}</div>;
}

/** Fills the space left on a page: the largest size that fits, or as many whole sentences as fit. */
function FillText({ text, small }: { text: string; small: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = ref.current;
    const copy = box?.firstElementChild as HTMLElement | null;
    if (!box || !copy) return;
    const sentences = text.match(/[\s\S]*?[.।!?](?=\s|$)\s*|[\s\S]+$/g) || [text];
    const fit = () => {
      copy.textContent = text;
      copy.style.webkitLineClamp = 'none';
      for (const size of small ? [13, 12, 11, 10.5] : [20, 19, 18, 17, 16, 15]) {
        copy.style.fontSize = `${size}px`;
        if (copy.scrollHeight <= box.clientHeight) return;
      }
      for (let count = sentences.length - 1; count > 0; count--) {
        copy.textContent = sentences.slice(0, count).join('').trim();
        if (copy.scrollHeight <= box.clientHeight) return;
      }
      const line = parseFloat(getComputedStyle(copy).lineHeight);
      copy.style.webkitLineClamp = String(Math.max(1, Math.floor(box.clientHeight / line)));
    };
    fit();
    void document.fonts?.ready.then(fit);
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    return () => observer.disconnect();
  }, [text, small]);
  return <div className="rq-book-fill" ref={ref}><p>{text}</p></div>;
}

/**
 * Sheet 0 is the cover, and the book lies open at the contents. Each project fills a spread: picture on the back of one
 * sheet, details on the front of the next. Phones show the same two pages smaller, with the title and link below the book.
 */
export function ProjectBook({ projects, bn }: { projects: BookProject[]; bn: boolean }) {
  const narrow = useNarrow();
  const [page, setPage] = useState(1);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const count = projects.length;
  const number = (value: number) => value.toLocaleString(bn ? 'bn-BD' : 'en-US');
  const last = count + 2;
  const go = (next: number) => setPage(Math.min(last, Math.max(0, next)));

  const picture = (project: BookProject) => (
    <div className="rq-book-picture"><img {...sized(project.image, '(max-width: 700px) 60vw, 430px')} alt={project.imageAlt} width="1200" height="800" loading="lazy" decoding="async" /></div>
  );
  const labels = (project: BookProject) => (
    <p className="rq-book-labels"><span>{project.category}</span>{project.concept && <span className="is-concept">{bn ? 'ডিজাইন কনসেপ্ট' : 'Design concept'}</span>}</p>
  );
  const includes = (project: BookProject, limit: number) => project.features.length > 0 && <>
    <h4>{bn ? 'যা যা আছে' : 'What it includes'}</h4>
    <ul>{project.features.slice(0, limit).map(feature => <li key={feature}>{feature}</li>)}</ul>
  </>;
  const details = (project: BookProject, index: number) => (
    <article className="rq-book-details">
      {labels(project)}
      <h3>{project.title}</h3>
      <FillText text={project.story} small={narrow} />
      {(project.tech.length > 0 || project.status) && <dl className="rq-book-facts">
        {project.status && <div><dt>{bn ? 'অবস্থা' : 'Status'}</dt><dd>{project.status}</dd></div>}
        {project.tech.length > 0 && <div><dt>{bn ? 'প্রযুক্তি' : 'Built with'}</dt><dd>{project.tech.slice(0, narrow ? 3 : 8).join(', ')}</dd></div>}
      </dl>}
      {!narrow && <Link to={project.path} className="rq-book-more" aria-label={`${bn ? 'বিস্তারিত দেখুন' : 'More details'}: ${project.title}`}>
        {bn ? 'বিস্তারিত দেখুন' : 'More details'} <ArrowRight size={17} aria-hidden="true" />
      </Link>}
      <span className="rq-book-folio">{number(index + 1)}</span>
    </article>
  );
  const overview = (project: BookProject) => (
    <div className="rq-book-overview">
      {picture(project)}
      {includes(project, 8)}
    </div>
  );
  const intro = (
    <div className="rq-book-intro">
      <img {...sized('/logo.png', '64px')} alt="" width="56" height="56" />
      <h3>{bn ? 'রিজকারা টেকের প্রজেক্ট' : 'Projects by RizQara Tech'}</h3>
      <FillText small={narrow} text={bn
        ? `এই বইয়ে আছে আমাদের ${number(count)}টি কাজ: ওয়েবসাইট, মোবাইল অ্যাপ, ব্যবসার সফটওয়্যার আর এআই টুল।

প্রতিটি প্রজেক্টের জন্য দুই পাতা। বাম পাতায় প্রজেক্টের ছবি আর তাতে কী কী আছে। ডান পাতায় কাজটা কী নিয়ে, এখন কোন অবস্থায় আছে আর কোন প্রযুক্তিতে তৈরি।

যেগুলো এখনো শুধু ডিজাইন, সেগুলোর গায়ে "ডিজাইন কনসেপ্ট" লেখা আছে।

সূচিপত্র থেকে যেকোনো প্রজেক্ট বেছে নিন, অথবা একটা একটা করে পাতা উল্টান। পুরো গল্প পড়তে "বিস্তারিত দেখুন" চাপুন।`
        : `This book holds ${number(count)} pieces of our work: websites, mobile apps, business software and AI tools.

Every project gets two pages. On the left is a picture of it and what it includes. On the right is what the work is about, where it stands today and what it is built with.

Anything that is still only a design is marked "Design concept".

Pick a project from the contents, or turn the pages one at a time. "More details" opens the full project page.`} />
      <button type="button" className="rq-book-more" onClick={() => go(2)}>{bn ? 'পড়া শুরু করুন' : 'Start reading'} <ArrowRight size={17} aria-hidden="true" /></button>
    </div>
  );
  const contents = (
    <div className="rq-book-contents">
      <h3>{bn ? 'সূচিপত্র' : 'Contents'}</h3>
      <ol>
        {projects.map((project, index) => (
          <li key={project.id}><button type="button" onClick={() => go(index + 2)}>
            <span>{project.title}</span><small>{project.category}</small><b>{number(index + 1)}</b>
          </button></li>
        ))}
      </ol>
    </div>
  );
  const cover = (
    <button type="button" className="rq-book-cover" onClick={() => go(1)}>
      <img {...sized('/logo.png', '64px')} alt="" width="64" height="64" />
      <span className="rq-book-cover-title">{bn ? 'আমাদের কাজের বই' : 'The book of our work'}</span>
      <span className="rq-book-cover-name">RizQara Tech</span>
      <span className="rq-book-cover-open">{bn ? 'বইটি খুলুন' : 'Open the book'} <ArrowRight size={17} aria-hidden="true" /></span>
    </button>
  );
  const ending = (
    <div className="rq-book-cover is-ending">
      <span className="rq-book-cover-title">{bn ? 'পরের পাতাটা আপনার হতে পারে' : 'The next page could be yours'}</span>
      <Link to="/projects" className="rq-book-cover-open">{bn ? 'সব প্রজেক্ট দেখুন' : 'See all projects'} <ArrowRight size={17} aria-hidden="true" /></Link>
    </div>
  );

  // The ending is the back of the last sheet.
  const total = count + 2;
  const current = projects[page - 2];
  const near = (sheet: number) => Math.abs(sheet - page) <= 2;
  const closed = page === 0 ? 'start' : page === last ? 'end' : 'open';
  const status = page === 0 ? (bn ? 'মলাট' : 'Cover') : page === 1 ? (bn ? 'সূচিপত্র' : 'Contents')
    : page === last ? (bn ? 'শেষ পাতা' : 'Last page') : `${number(page - 1)} / ${number(count)}`;
  const front = (sheet: number) => sheet === 0 ? cover : sheet === 1 ? contents
    : near(sheet) && details(projects[sheet - 2], sheet - 2);
  const back = (sheet: number) => sheet === 0 ? intro : sheet === count + 1 ? ending
    : near(sheet) && overview(projects[sheet - 1]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); go(page + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); go(page - 1); }
  };
  const onTouchEnd = (event: TouchEvent) => {
    if (!touch.current) return;
    const x = event.changedTouches[0].clientX - touch.current.x;
    const y = event.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) go(page + (x < 0 ? 1 : -1));
  };

  return (
    <div className="rq-book" role="group" aria-roledescription={bn ? 'বই' : 'book'} aria-label={bn ? 'প্রজেক্টের বই' : 'Project book'} onKeyDown={onKeyDown}>
      <div className="rq-book-stage" onTouchStart={event => { touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }} onTouchEnd={onTouchEnd}>
        <div className="rq-book-body" data-closed={closed}>
          {Array.from({ length: total }, (_, sheet) => {
            const turned = sheet < page;
            const depth = turned ? page - 1 - sheet : sheet - page;
            // The first and last sheets are the hard cover. Lying open, each shows its board and page edges around the paper.
            const hard = sheet === 0 || sheet === total - 1;
            const lying = sheet === 0 ? turned : hard && !turned;
            const share = sheet === 0 ? page / last : 1 - page / last;
            return (
              <div key={sheet} className="rq-book-sheet" data-turned={turned || undefined} data-hard={hard || undefined} data-far={(depth > 3 && !hard) || undefined}
                style={{ '--depth': `${-Math.min(depth, 6) - (lying ? 3 : 0)}px`, '--stack': share } as CSSProperties}>
                {hard && <div className={`rq-book-board ${sheet === 0 ? 'is-left' : 'is-right'}`} aria-hidden="true" />}
                <Face side="front" open={sheet === page} className={sheet === 0 ? 'is-hard' : ''}>{front(sheet)}</Face>
                <Face side="back" open={sheet === page - 1} className={sheet === count + 1 ? 'is-hard' : ''}>{back(sheet)}</Face>
              </div>
            );
          })}
        </div>
      </div>
      <div className="rq-book-controls">
        <button type="button" onClick={() => go(page - 1)} disabled={page === 0} aria-label={bn ? 'আগের পাতা' : 'Previous page'}><ChevronLeft size={21} aria-hidden="true" /></button>
        <span role="status">{status}</span>
        <button type="button" onClick={() => go(page + 1)} disabled={page === last} aria-label={bn ? 'পরের পাতা' : 'Next page'}><ChevronRight size={21} aria-hidden="true" /></button>
      </div>
      {narrow && current && <div className="rq-book-caption">
        <strong>{current.title}</strong>
        <Link to={current.path} className="rq-book-more">{bn ? 'বিস্তারিত দেখুন' : 'More details'} <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>}
    </div>
  );
}
