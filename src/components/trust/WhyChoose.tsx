import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import '../../styles/why-choose.css';

type Words = [en: string, bn: string];

const steps: { title: Words; text: Words }[] = [
    { title: ['Draft', 'খসড়া'], text: ['You tell us what you want. We write it down as a first draft that you can change.', 'আপনি কী চান বলেন। আমরা সেটা প্রথম খসড়া হিসেবে লিখি, আপনি বদলাতে পারেন।'] },
    { title: ['Structure', 'কাঠামো'], text: ['We plan the pages, the steps and who can see what, before anything is drawn.', 'কোন কোন পেজ থাকবে, কোন ধাপের পর কোনটা, কে কী দেখবে, আঁকার আগেই ঠিক হয়।'] },
    { title: ['Design', 'ডিজাইন'], text: ['You see every screen and ask for changes until it looks the way you like.', 'প্রতিটা স্ক্রিন দেখেন, নিজের পছন্দমতো না হওয়া পর্যন্ত বদলাতে বলেন।'] },
    { title: ['Code', 'কোড'], text: ['Only then do our developers build it, in small parts that you can try yourself.', 'এরপরই ডেভেলপাররা বানানো শুরু করেন, ছোট ছোট অংশে, যেগুলো নিজে চালিয়ে দেখা যায়।'] },
    { title: ['Delivery', 'ডেলিভারি'], text: ['The first working part reaches you as early as possible. The rest follows step by step.', 'প্রথম চালু অংশটা যত তাড়াতাড়ি সম্ভব হাতে পান। বাকিটা ধাপে ধাপে আসে।'] },
];

const brand: { title: Words; text: Words; to: string }[] = [
    { title: ['Logo and brand look', 'লোগো আর ব্র্যান্ডের চেহারা'], text: ['A logo, colours and designs that people remember.', 'মনে রাখার মতো লোগো, রং আর ডিজাইন।'], to: '/services/logo-visual-identity' },
    { title: ['Profiles and social pages', 'প্রোফাইল আর সোশ্যাল পেজ'], text: ['We set up your pages properly and help you keep them active.', 'পেজগুলো ঠিকভাবে সাজিয়ে দিই, নিয়মিত চালু রাখতেও সাহায্য করি।'], to: '/services/social-media-management' },
    { title: ['Website or app', 'ওয়েবসাইট বা অ্যাপ'], text: ['A site, shop, app or software built around your business.', 'আপনার ব্যবসার মতো করে বানানো সাইট, দোকান, অ্যাপ বা সফটওয়্যার।'], to: '/services/custom-website-development' },
    { title: ['SEO', 'এসইও'], text: ['We help Google understand your website, so customers can find it.', 'গুগল যেন আপনার ওয়েবসাইট বোঝে আর গ্রাহক খুঁজে পান, সেই কাজ করি।'], to: '/services/search-engine-optimization' },
    { title: ['Digital marketing', 'ডিজিটাল মার্কেটিং'], text: ['Content and advertising that bring people to your brand.', 'কনটেন্ট আর বিজ্ঞাপন, যা মানুষকে আপনার ব্র্যান্ডে নিয়ে আসে।'], to: '/services/digital-marketing' },
];

const questions: { q: Words; a: Words }[] = [
    { q: ['Why should I choose RizQara Tech?', 'আমি কেন RizQara Tech বেছে নেব?'], a: ['One team handles your logo, website, app, software, SEO and marketing. You approve a draft and the design before we write code, and maintenance is free for one year after delivery.', 'লোগো, ওয়েবসাইট, অ্যাপ, সফটওয়্যার, এসইও আর মার্কেটিং, সব এক টিম করে। কোড লেখার আগে আপনি খসড়া আর ডিজাইন দেখে অনুমতি দেন, আর ডেলিভারির পর এক বছর মেইনটেন্যান্স ফ্রি।'] },
    { q: ['Can I take only one service?', 'শুধু একটা সেবা নেওয়া যাবে?'], a: ['Yes. Start with a logo or a website, and add the next part when you are ready. You can also take several services together.', 'যাবে। লোগো বা ওয়েবসাইট দিয়ে শুরু করুন, পরে দরকার হলে বাকিটা যোগ করুন। একসঙ্গে কয়েকটা সেবাও নিতে পারেন।'] },
    { q: ['What does the free year of maintenance cover?', 'ফ্রি এক বছরের মেইনটেন্যান্সে কী কী থাকে?'], a: ['What is covered is written in your agreement before work starts. After the free year, maintenance is paid.', 'কী কী থাকবে, কাজ শুরুর আগেই চুক্তিতে লেখা হয়। ফ্রি এক বছরের পর মেইনটেন্যান্সের খরচ আছে।'] },
    { q: ['Can I hire your developers from another country?', 'বিদেশ থেকে কি আপনাদের ডেভেলপার নেওয়া যায়?'], a: ['Yes. Our developers can work for you as your team, for one project or for longer. We agree the people, the hours and the price in writing first.', 'যায়। আমাদের ডেভেলপাররা আপনার টিম হয়ে কাজ করতে পারেন, একটা প্রজেক্টে বা লম্বা সময়ের জন্য। কারা কাজ করবেন, কত সময়, কত খরচ, আগেই লিখিত ঠিক হয়।'] },
];

export const whyChooseSchema = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: questions.map(({ q, a }) => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: a[0] } })),
};

/** Why clients pick us, told in the order a client meets it: the work, the services, the people and the questions. */
export function WhyChoose({ bn }: { bn: boolean }) {
    const say = (words: Words) => words[bn ? 1 : 0];
    return (
        <div className="rq-reasons">
            <section aria-labelledby="rq-reasons-steps">
                <h2 id="rq-reasons-steps">{say(['Your idea first, code after that', 'আগে আপনার ভাবনা, তারপর কোড'])}</h2>
                <p>{say(['We work as a team on every project and build it your way. You always know which step comes next.', 'প্রতিটা প্রজেক্টে আমরা টিম হয়ে কাজ করি, আর বানাই আপনার পছন্দমতো। এরপর কোন ধাপ, সব সময় জানেন।'])}</p>
                <ol className="rq-reasons-steps">
                    {steps.map(({ title, text }, index) => (
                        <li key={title[0]}><b aria-hidden="true">{(index + 1).toLocaleString(bn ? 'bn-BD' : 'en-US')}</b><h3>{say(title)}</h3><p>{say(text)}</p></li>
                    ))}
                </ol>
            </section>

            <section className="rq-reasons-brand" aria-labelledby="rq-reasons-brand">
                <div>
                    <h2 id="rq-reasons-brand">{say(['Everything a new brand needs, in one place', 'নতুন ব্র্যান্ডের যা যা লাগে, সব এক জায়গায়'])}</h2>
                    <p>{say(['Starting a brand usually means finding a designer, a developer and a marketer, and explaining the same idea to each of them. Here one team does it all.', 'ব্র্যান্ড শুরু করতে গেলে ডিজাইনার, ডেভেলপার আর মার্কেটার আলাদা করে খুঁজতে হয়, একই কথা সবাইকে বোঝাতে হয়। এখানে এক টিমই সব করে।'])}</p>
                    <p>{say(['Take everything together or go part by part. Start with what you need today.', 'সব একসঙ্গে নিন, অথবা একটা একটা করে। আজ যেটা দরকার, সেটা দিয়েই শুরু করুন।'])}</p>
                    <Link className="rq-reasons-button" to="/services">{say(['See all services', 'সব সেবা দেখুন'])} <ArrowRight aria-hidden="true" /></Link>
                </div>
                <ul>
                    {brand.map(({ title, text, to }) => (
                        <li key={to}><Link to={to}><span><strong>{say(title)}</strong><small>{say(text)}</small></span><ArrowRight aria-hidden="true" /></Link></li>
                    ))}
                </ul>
            </section>

            <section className="rq-reasons-care" aria-labelledby="rq-reasons-care">
                <h2 id="rq-reasons-care">{say(['We do not leave after launch', 'লাইভের পর আমরা চলে যাই না'])}</h2>
                <div>
                    <div><strong>{say(['1 year', '১ বছর'])}</strong><h3>{say(['Free maintenance', 'ফ্রি মেইনটেন্যান্স'])}</h3><p>{say(['After delivery we look after your project free for one year. What it covers is in the agreement.', 'ডেলিভারির পর এক বছর আপনার প্রজেক্ট ফ্রি দেখাশোনা করি। কী কী থাকে, চুক্তিতে লেখা।'])}</p></div>
                    <div><strong>{say(['Any time', 'যেকোনো সময়'])}</strong><h3>{say(['Message us', 'মেসেজ করুন'])}</h3><p>{say(['Your message goes to a developer, who looks at the problem and tries to solve it.', 'আপনার মেসেজ একজন ডেভেলপারের কাছে যায়। তিনি সমস্যাটা দেখেন আর সমাধানের চেষ্টা করেন।'])}</p></div>
                </div>
            </section>

            <div className="rq-reasons-people">
                <section aria-labelledby="rq-reasons-hire">
                    <h2 id="rq-reasons-hire">{say(['Clients abroad can hire our developers', 'বিদেশি ক্লায়েন্টরা আমাদের ডেভেলপার নিতে পারেন'])}</h2>
                    <p>{say(['Need more hands, not a whole new company? Our developers in Bangladesh can work for you as your own team. You set the priorities, and we take care of the people.', 'পুরো কোম্পানি নয়, শুধু বাড়তি কাজের মানুষ দরকার? বাংলাদেশ থেকে আমাদের ডেভেলপাররা আপনার নিজের টিম হয়ে কাজ করতে পারেন। কোন কাজ আগে হবে আপনি ঠিক করেন, টিম সামলাই আমরা।'])}</p>
                    <div>
                        <Link className="rq-reasons-button" to="/contact">{say(['Ask about a team', 'টিম নিয়ে কথা বলুন'])} <ArrowRight aria-hidden="true" /></Link>
                        <Link to="/blog/hire-software-developers-in-bangladesh">{say(['How hiring from abroad works', 'বিদেশ থেকে নেওয়ার নিয়ম'])}</Link>
                    </div>
                </section>
                <section aria-labelledby="rq-reasons-learn">
                    <h2 id="rq-reasons-learn">{say(['New developers grow here, with a salary', 'নতুন ডেভেলপাররা এখানে শেখেন, বেতনও পান'])}</h2>
                    <p>{say(['We take in people who are still learning. They watch, take part in live projects next to our team, and are paid for their work.', 'যাঁরা এখনো শিখছেন, আমরা তাঁদের নিই। তাঁরা দেখেন, আমাদের টিমের পাশে থেকে লাইভ প্রজেক্টে কাজ করেন, আর কাজের জন্য বেতন পান।'])}</p>
                    <div><Link to="/careers">{say(['Join the team', 'টিমে যোগ দিন'])}</Link><Link to="/academy">{say(['Learn at our academy', 'একাডেমিতে শিখুন'])}</Link></div>
                </section>
            </div>

            <section className="rq-reasons-questions" aria-labelledby="rq-reasons-questions">
                <h2 id="rq-reasons-questions">{say(['Questions clients ask first', 'ক্লায়েন্টরা আগে যা জিজ্ঞেস করেন'])}</h2>
                <div>{questions.map(({ q, a }) => <div key={q[0]}><h3>{say(q)}</h3><p>{say(a)}</p></div>)}</div>
            </section>
        </div>
    );
}
