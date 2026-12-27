import { useEffect, useRef, useState, type CSSProperties } from 'react';
import '../../styles/about-page.css';

type Milestone = { year: string; title: string; subtitle: string; short: string; details: string; stat?: string; statLabel?: string };

const milestonesFor = (bn: boolean): Milestone[] => [
    {
        year: bn ? 'সেপ্টেম্বর ২০২৩' : 'Sep 2023',
        title: bn ? 'ফ্রিল্যান্স শিকড়' : 'Freelance Roots',
        subtitle: bn ? 'ভিত্তি' : 'The Foundation',
        short: bn ? 'ছোট চালিত দল। কোনো নাম নেই। বিশুদ্ধ গুণমান।' : 'Small driven team. No name. Pure quality.',
        details: bn ? 'রিজকারা টেক ২০২৩ সালের সেপ্টেম্বরে একটি ছোট কিন্তু চালিত ফ্রিল্যান্স দল হিসেবে শুরু হয়েছিল—ডেভেলপার এবং ডিজাইনাররা একটি শেয়ার করা মানসিকতা নিয়ে একসাথে কাজ করছে: বাস্তব ফলাফল প্রদান করা। কোনো কোম্পানির নাম বা আনুষ্ঠানিক কাঠামো ছাড়াই, আমরা সম্পূর্ণরূপে গুণমান, সহযোগিতা এবং ক্লায়েন্টদের বিশ্বাস অর্জনের দিকে মনোনিবেশ করেছি। সেই পর্যায়টি আমাদের সংস্কৃতিকে রূপ দিয়েছে এবং পরবর্তীতে যা কিছু হয়েছে তার ভিত্তি স্থাপন করেছে।' : 'RizQara Tech started in September 2023 as a small but driven freelance team—developers and designers working together with one shared mindset: deliver real results. Without a company name or formal structure, we focused purely on quality, collaboration, and earning client trust. That phase shaped our culture and laid the foundation for everything that followed.'
    },
    {
        year: bn ? 'জানুয়ারি ২০২৫' : 'Jan 2025',
        title: bn ? 'অফিসিয়াল লঞ্চ' : 'Official Launch',
        subtitle: bn ? 'শুরু' : 'The Beginning',
        short: bn ? '৮ জন মূল সদস্য। অফিসিয়াল নিবন্ধন।' : '8 Core Members. Official Registration.',
        stat: '8',
        statLabel: bn ? 'মূল সদস্য' : 'Core Members',
        details: bn ? 'ডিসেম্বর ২০২৪-এর মধ্যে, আমাদের ক্রমবর্ধমান কাজের চাপ এবং দৃষ্টিভঙ্গি একটি বিষয় পরিষ্কার করে দিয়েছে—আরও বড় কিছু তৈরি করার সময় এসেছে। ৫ জানুয়ারী, ২০২৫-এ, রিজকারা টেক একটি সফটওয়্যার কোম্পানি হিসেবে আনুষ্ঠানিকভাবে নিবন্ধিত হয়েছে, ৮ জন দক্ষ পেশাদারের একটি মূল দলের সাথে লঞ্চ করছে।' : 'By December 2024, our growing workload and vision made one thing clear—it was time to build something bigger. On January 5, 2025, RizQara Tech was officially registered as a software company, launching with a core team of 8 skilled professionals.'
    },
    {
        year: bn ? 'প্রথম বছর' : 'First Year',
        title: bn ? 'দ্রুত বৃদ্ধি' : 'Rapid Growth',
        subtitle: bn ? 'প্রভাব' : 'The Impact',
        short: bn ? '১২টি প্রকল্প বিতরণ। জায়ান্টদের দ্বারা বিশ্বস্ত।' : '12 Projects Delivered. Trusted by Giants.',
        stat: '12',
        statLabel: bn ? 'প্রকল্প সম্পন্ন' : 'Projects Done',
        details: bn ? 'আমাদের প্রথম বছরের মধ্যে, আমরা সফলভাবে ১২টি সম্পূর্ণ প্রকল্প ডেলিভার করেছি, ৫টি প্রাথমিক এনগেজমেন্ট দিয়ে শুরু করেছি এবং পারফরম্যান্স এবং রেফারেলের মাধ্যমে প্রসারিত করেছি। আমরা গর্বের সাথে গ্রামীণফোন, অ্যাপেক্স, সাউথইস্ট ব্যাংক, দারাজের মতো ব্র্যান্ডের পাশাপাশি রেস্তোরাঁ, কোচিং সেন্টার এবং আন্তর্জাতিক ক্লায়েন্টদের সাথে কাজ করেছি।' : 'Within our first year, we successfully delivered 12 complete projects, starting with 5 initial engagements and expanding through performance and referrals. We’ve proudly worked with brands such as Grameenphone, Apex, Southeast Bank, Daraz, along with restaurants, coaching centers, and international clients.'
    },
    {
        year: '2026',
        title: bn ? 'স্কেল এবং কর্তৃত্ব' : 'Scale & Authority',
        subtitle: bn ? 'উচ্চ-মূল্যের প্রকল্প + প্রক্রিয়া পরিপক্কতা' : 'High-value projects + process maturity',
        short: bn ? '৫টি এন্টারপ্রাইজ-স্তরের প্রকল্প সুরক্ষিত করুন। দল ১৫-১৮ সদস্যে বৃদ্ধি পায়।' : 'Secure 5 enterprise-level projects. Team grows to 15–18 members.',
        stat: '15+',
        statLabel: bn ? 'টিম সদস্য' : 'Team Members',
        details: bn ? `ফোকাস: উচ্চ-মূল্যের প্রকল্প + প্রক্রিয়া পরিপক্কতা\n\n• ৫টি এন্টারপ্রাইজ-স্তর / উচ্চ-বাজেট প্রকল্প সুরক্ষিত করা\n• মূল পরিষেবাগুলি শক্তিশালী করা: ওয়েব অ্যাপস, পিডব্লিউএ, ইউআই/ইউএক্স, সফটওয়্যার ডেভেলপমেন্ট\n• একটি শক্তিশালী প্রকল্প কেস স্টাডি লাইব্রেরি তৈরি করা\n• দল ৮ → ১৫-১৮ সদস্যে প্রসারিত করা\n• কন্টেন্ট-চালিত বৃদ্ধি শুরু করা: ব্লগ, টেক ভিডিও, লিংকডইন উপস্থিতি\n• অভ্যন্তরীণ সিস্টেম উন্নত করা: কিউএ, ডেভঅপস, প্রজেক্ট ট্র্যাকিং\n• আন্তর্জাতিক ক্লায়েন্ট অধিগ্রহণ শুরু করা (আপওয়ার্ক, লিংকডইন, রেফারেল)\n\nফলাফল: একটি গুরুতর, নির্ভরযোগ্য সফটওয়্যার কোম্পানি হিসেবে স্বীকৃত` : `Focus: High-value projects + process maturity

• Secure 5 enterprise-level / high-budget projects
• Strengthen core services: Web Apps, PWA, UI/UX, Software Development
• Build a strong project case study library
• Expand team from 8 → 15–18 members
• Launch content-driven growth: blogs, tech videos, LinkedIn presence
• Improve internal systems: QA, DevOps, project tracking
• Start international client acquisition (Upwork, LinkedIn, referrals)

Outcome: Recognized as a serious, reliable software company`
    },
    {
        year: '2027',
        title: bn ? 'সম্প্রসারণ এবং গ্লোবাল রিচ' : 'Expansion & Global Reach',
        subtitle: bn ? 'ব্র্যান্ড + আন্তর্জাতিক ফুটপ্রিন্ট' : 'Brand + international footprint',
        short: bn ? 'রিমোট আন্তর্জাতিক অপারেশন খুলুন। দল ২৫-৩০ সদস্যে বৃদ্ধি পায়।' : 'Open remote international operations. Team grows to 25–30 members.',
        stat: '25+',
        statLabel: bn ? 'টিম সদস্য' : 'Team Members',
        details: bn ? `ফোকাস: ব্র্যান্ড + আন্তর্জাতিক ফুটপ্রিন্ট\n\n• রিমোট আন্তর্জাতিক অপারেশন খোলা (২-৩টি দেশে ক্লায়েন্ট)\n• টিম বৃদ্ধি: ২৫-৩০ সদস্য\n• বিশেষায়িত দল চালু করা (ফ্রন্টএন্ড, ব্যাকএন্ড, ইউআই/ইউএক্স, মার্কেটিং)\n• SaaS / অভ্যন্তরীণ পণ্য চালু করা (অ্যাডমিন টুল, সিআরএম, বা বিশেষ প্ল্যাটফর্ম)\n• স্টার্টআপ, এজেন্সি এবং স্থানীয় এন্টারপ্রাইজগুলির সাথে অংশীদারিত্ব\n• অফিসিয়াল সার্টিফিকেশন এবং অংশীদারিত্ব (গুগল, মেটা, এডব্লিউএস, ইত্যাদি)\n\nফলাফল: রিজকারা টেক একটি স্বীকৃত ক্রস-বর্ডার সার্ভিস প্রোভাইডার হয়ে ওঠে` : `Focus: Brand + international footprint

• Open remote international operations (clients in 2–3 countries)
• Team growth: 25–30 members
• Introduce specialized teams (Frontend, Backend, UI/UX, Marketing)
• Launch SaaS / internal product (admin tool, CRM, or niche platform)
• Partnerships with startups, agencies, and local enterprises
• Official certifications & partnerships (Google, Meta, AWS, etc.)

Outcome: RizQara Tech becomes a recognized cross-border service provider`
    },
    {
        year: '2028',
        title: bn ? 'উদ্ভাবন এবং বাজার নেতৃত্ব' : 'Innovation & Market Leadership',
        subtitle: bn ? 'পণ্য, নেতৃত্ব, এবং প্রভাব' : 'Products, leadership, and influence',
        short: bn ? '২-৩টি নিজস্ব পণ্য চালু করুন। টিমের আকার: ৪০+ পেশাদার।' : 'Launch 2–3 proprietary products. Team size: 40+ professionals.',
        stat: '40+',
        statLabel: bn ? 'পেশাদার' : 'Professionals',
        details: bn ? `ফোকাস: পণ্য, নেতৃত্ব, এবং প্রভাব\n\n• বড় মাপের এন্টারপ্রাইজ এবং সরকারি স্তরের প্রকল্পগুলি সরবরাহ করা\n• ২-৩টি নিজস্ব পণ্য বা প্ল্যাটফর্ম চালু করা\n• টিমের আকার: ৪০+ পেশাদার\n• ফিজিক্যাল অফিস সম্প্রসারণ বা দ্বিতীয় শাখা খোলা\n• আরএন্ডডি এবং এআই-চালিত সমাধান তৈরি করা\n• টেক ইভেন্ট, ওয়ার্কশপ এবং ডেভেলপার প্রোগ্রাম হোস্ট করা\n• রিজকারা টেক-কে টেক এবং উদ্ভাবনে চিন্তাশীল নেতা হিসেবে অবস্থান করা\n\nফলাফল: পণ্য, মানুষ এবং দীর্ঘমেয়াদী প্রভাব সহ মার্কেট লিডার` : `Focus: Products, leadership, and influence

• Deliver large-scale enterprise & government-level projects
• Launch 2–3 proprietary products or platforms
• Team size: 40+ professionals
• Open physical office expansion or second branch
• Build R&D and AI-driven solutions
• Host tech events, workshops, and developer programs
• Position RizQara Tech as a thought leader in tech & innovation

Outcome: Market leader with products, people, and long-term impact`
    },
    {
        year: '2029',
        title: bn ? 'গ্লোবাল উপস্থিতি এবং ব্র্যান্ড পাওয়ার' : 'Global Presence & Brand Power',
        subtitle: bn ? 'আন্তর্জাতিক প্রতিষ্ঠা + এন্টারপ্রাইজ বিশ্বাস' : 'International establishment + enterprise trust',
        short: bn ? '৫+ দেশে ক্লায়েন্টদের সেবা করুন। টিম: ৬০-৮০ পেশাদার।' : 'Serve clients across 5+ countries. Team: 60–80 professionals.',
        stat: '60+',
        statLabel: bn ? 'পেশাদার' : 'Professionals',
        details: bn ? `ফোকাস: আন্তর্জাতিক প্রতিষ্ঠা + এন্টারপ্রাইজ বিশ্বাস\n\n• রিজকারা টেক-কে স্থানীয়ভাবে একটি বড় মাপের সফটওয়্যার কোম্পানি হিসেবে প্রতিষ্ঠিত করা\n• অফিসিয়াল আন্তর্জাতিক অপারেশন খোলা (শাখা বা আইনি সত্তা)\n• ৫+ দেশে ক্লায়েন্টদের সেবা করা\n• টিম বৃদ্ধি: ৬০-৮০ পেশাদার\n• মিশন-ক্রিটিক্যাল এন্টারপ্রাইজ প্রকল্পগুলি সরবরাহ করা\n• শক্তিশালী নিয়োগকর্তা ব্র্যান্ড: সেরা প্রতিভা এখানে কাজ করতে চায়\n• বাংলাদেশ-ভিত্তিক গ্লোবাল টেক কোম্পানি হিসেবে স্বীকৃত\n• দীর্ঘমেয়াদী চুক্তি এবং রিটেইনার থেকে আয়\n• শক্তিশালী অভ্যন্তরীণ নেতৃত্ব এবং ব্যবস্থাপনা কাঠামো\n\nফলাফল: রিজকারা টেক একটি বিশ্বস্ত আন্তর্জাতিক সফটওয়্যার পার্টনার হয়ে ওঠে` : `Focus: International establishment + enterprise trust

• Establish RizQara Tech as a large-scale software company locally
• Open official international operations (branch or legal entity)
• Serve clients across 5+ countries
• Team growth: 60–80 professionals
• Deliver mission-critical enterprise projects
• Strong employer brand: top talent wants to work here
• Recognized as a Bangladesh-based global tech company
• Revenue from long-term contracts & retainers
• Strong internal leadership and management structure

Outcome: RizQara Tech becomes a trusted international software partner`
    },
    {
        year: '2030',
        title: bn ? 'পণ্য কোম্পানি এবং শিল্প নেতা' : 'Product Company & Industry Leader',
        subtitle: bn ? 'মালিকানা, উদ্ভাবন এবং প্রভাব' : 'Ownership, innovation, and influence',
        short: bn ? 'পরিষেবা থেকে পণ্য কোম্পানিতে রূপান্তর। টিম: ১০০+ কর্মচারী।' : 'Transition to service + product company. Team: 100+ employees.',
        stat: '100+',
        statLabel: bn ? 'কর্মচারী' : 'Employees',
        details: bn ? `ফোকাস: মালিকানা, উদ্ভাবন এবং প্রভাব\n\n• শুধুমাত্র পরিষেবা থেকে পরিষেবা + পণ্য কোম্পানিতে রূপান্তর\n• বিশ্বব্যাপী ব্যবহৃত ফ্ল্যাগশিপ SaaS পণ্য চালু করা\n• ডেডিকেটেড আরএন্ডডি এবং এআই উদ্ভাবন বিভাগ\n• সরকার, বড় এন্টারপ্রাইজ এবং গ্লোবাল ব্র্যান্ডগুলির সাথে কাজ করা\n• টিমের আকার: ১০০+ কর্মচারী\n• ইন-হাউস ট্রেনিং প্রোগ্রাম এবং টেক একাডেমি তৈরি করা\n• সফটওয়্যার, ডিজাইন এবং ডিজিটাল উদ্ভাবনে চিন্তাশীল নেতা হওয়া\n• ২০৩০ এর পরে দীর্ঘমেয়াদী ভিশন পরিকল্পনা\n\nফলাফল: রিজকারা টেক একটি গ্লোবাল টেক লিডার হিসেবে দাঁড়িয়েছে, শুধু একটি ভেন্ডর নয়` : `Focus: Ownership, innovation, and influence

• Transition from service-only to service + product company
• Launch flagship SaaS products used globally
• Dedicated R&D and AI innovation division
• Work with government, large enterprises, and global brands
• Team size: 100+ employees
• Build in-house training programs & tech academy
• Become a thought leader in software, design, and digital innovation
• Long-term vision planning beyond 2030

Outcome: RizQara Tech stands as a global tech leader, not just a vendor`
    }
];

/** Each stop owns the stretch of track that leads to the next one. The maroon deepens as the company grows. */
const colours = ['#bd4c4c', '#ab3a3a', '#992b2b', '#871e1e', '#741212', '#620909', '#500000', '#380000'];
const track = [
  'M150 74H330L390 44H450', 'M450 44H570L630 74H750', 'M750 74H870L930 44H1050',
  'M1050 44H1136Q1180 44 1180 88V270Q1180 314 1136 314H1050', 'M1050 314H930L870 344H750', 'M750 344H630L570 314H450', 'M450 314H330L270 344H150',
];
/** The stop we are at now. Everything after it is a plan. */
const now = 3;
const stateOf = (index: number) => index < now ? 'reached' : index === now ? 'now' : 'planned';

function Board({ stop, colour, state, bn, wide }: { stop: Milestone; colour: string; state: 'reached' | 'now' | 'planned'; bn: boolean; wide?: boolean }) {
  const lines = stop.details.split('\n').map(line => line.trim()).filter(Boolean);
  const points = lines.filter(line => line.startsWith('•')).map(line => line.slice(1).trim());
  return (
    <div className="rq-metro-board" data-wide={wide || undefined} style={{ '--line': colour } as CSSProperties} aria-live={wide ? 'polite' : undefined}>
      <div className="rq-metro-sign">
        <span>{stop.year}</span>
        <h3>{stop.title}</h3>
        {stop.stat && <p><strong>{stop.stat}</strong> {stop.statLabel}</p>}
        <small>{(bn ? { reached: 'পেরিয়ে এসেছি', now: 'এ বছরের লক্ষ্য', planned: 'পরিকল্পনা' } : { reached: 'Reached', now: 'This year’s goal', planned: 'Planned' })[state]}</small>
      </div>
      <div className="rq-metro-story">
        {lines.filter(line => !line.startsWith('•')).slice(0, 1).map(line => <p key={line}>{line}</p>)}
        {points.length > 0 && <ul>{points.map(point => <li key={point}>{point}</li>)}</ul>}
        {lines.filter(line => !line.startsWith('•')).slice(1).map(line => <p key={line}><b>{line}</b></p>)}
      </div>
    </div>
  );
}

/** The company's growth drawn as a metro line: one shade of maroon per stretch, solid where we have been, broken where we plan to go. */
export function GrowthMap({ bn }: { bn: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(() => !('IntersectionObserver' in window));
  const [active, setActive] = useState(now);
  const stops = milestonesFor(bn);
  useEffect(() => {
    if (!ref.current || seen) return;
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) setSeen(true); }, { threshold: .15 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [seen]);
  return (
    <section className="rq-metro" aria-labelledby="growth-map">
      <header>
        <h2 id="growth-map">{bn ? 'প্রবৃদ্ধির রোডম্যাপ' : 'Growth Roadmap'}</h2>
        <p>{bn ? 'কোথা থেকে শুরু, এখন কোথায়, আর সামনে কোথায় যেতে চাই। যেকোনো স্টেশনে চাপ দিন।' : 'Where we started, where we are, and where we plan to go. Pick any stop.'}</p>
      </header>
      <div className="rq-metro-map" ref={ref} data-seen={seen || undefined}>
        <svg viewBox="0 0 1200 520" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {track.map((path, index) => <path key={path} className="rq-metro-track" d={path} pathLength={1} stroke={colours[index]} style={{ transitionDelay: `${index * .28}s` }} />)}
          {track.slice(now).map(path => <path key={path} className="rq-metro-plan" d={path} />)}
        </svg>
        <ol>
          {stops.map((stop, index) => (
            <li key={stop.year} style={{ '--line': colours[index], '--next': colours[index], '--wait': `${index * .28}s` } as CSSProperties} data-planned={index > now || undefined} data-ahead={index >= now || undefined}>
              <button type="button" aria-expanded={active === index} onClick={() => setActive(index)}>
                <span className="rq-metro-stop" aria-hidden="true" />
                <span className="rq-metro-year">{stop.year}{index === now && <em>{bn ? 'এখন এখানে' : 'We are here'}</em>}</span>
                <strong>{stop.title}</strong>
                <span className="rq-metro-short">{stop.short}</span>
              </button>
              {active === index && <Board stop={stop} colour={colours[index]} state={stateOf(index)} bn={bn} />}
            </li>
          ))}
        </ol>
      </div>
      <Board key={active} wide stop={stops[active]} colour={colours[active]} state={stateOf(active)} bn={bn} />
    </section>
  );
}
