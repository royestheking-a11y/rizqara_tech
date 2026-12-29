import { useEffect, useRef, useState } from 'react';
import { ProcessArt, type ProcessArtName } from './ProcessArt';
import '../../styles/process-journey.css';

const steps: { art: ProcessArtName; title: string; bn: string; text: string; textBn: string }[] = [
  { art: 'talk', title: 'Talk', bn: 'আলোচনা', text: 'We listen to your goal and agree on what to build first.', textBn: 'আপনার লক্ষ্য শুনি, কোনটা আগে বানাবো ঠিক করি।' },
  { art: 'design', title: 'Design', bn: 'ডিজাইন', text: 'You see every screen and approve it before any code.', textBn: 'কোড শুরুর আগেই সব স্ক্রিন দেখে মত দেন।' },
  { art: 'build', title: 'Build', bn: 'তৈরি', text: 'We build it in small parts, so you can follow the progress.', textBn: 'ছোট ছোট ভাগে বানাই, যাতে অগ্রগতি দেখতে পান।' },
  { art: 'launch', title: 'Launch', bn: 'লাইভ', text: 'We test it on real devices, then put it live.', textBn: 'সত্যিকারের ডিভাইসে পরীক্ষা করে লাইভ করি।' },
  { art: 'support', title: 'Support', bn: 'সাপোর্ট', text: 'We stay in touch for fixes, updates and new ideas.', textBn: 'সমস্যা, আপডেট আর নতুন ভাবনায় পাশে থাকি।' },
];

/** The five steps of a project. A line joins them one after another when the section scrolls into view. */
export function ProcessJourney({ bn }: { bn: boolean }) {
  const ref = useRef<HTMLOListElement>(null);
  const [seen, setSeen] = useState(() => import.meta.env.SSR || !('IntersectionObserver' in window));
  useEffect(() => {
    if (!ref.current || seen) return;
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) setSeen(true); }, { threshold: .15 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [seen]);
  return (
    <ol className="rq-journey" ref={ref} data-seen={seen || undefined}>
      {steps.map(step => (
        <li key={step.art}>
          <div className="rq-journey-picture"><ProcessArt name={step.art} /></div>
          <div className="rq-journey-copy">
            <h3>{bn ? step.bn : step.title}</h3>
            <p>{bn ? step.textBn : step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
