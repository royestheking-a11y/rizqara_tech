import { Cpu, ShieldCheck, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SEO } from '../SEO';
import { useData } from '../../context/DataContext';
import '../../styles/vision-2030.css';

const goals = [
    { value: '1M+', en: 'People using our software', bn: 'আমাদের সফটওয়্যার ব্যবহারকারী' },
    { value: '100+', en: 'Products and solutions', bn: 'পণ্য ও সফটওয়্যার সমাধান' },
    { value: '50+', en: 'Countries reached', bn: 'দেশে পৌঁছানোর লক্ষ্য' },
];

const pillars = [
    { icon: Cpu, title: 'Practical AI', titleBn: 'ব্যবহারিক এআই', en: 'Apply automation where it reduces repetitive work, with human review where decisions matter.', bn: 'পুনরাবৃত্তিমূলক কাজে অটোমেশন এবং গুরুত্বপূর্ণ সিদ্ধান্তে মানুষের পর্যালোচনা রাখুন।' },
    { icon: ShieldCheck, title: 'Security and resilience', titleBn: 'নিরাপত্তা ও স্থিতিস্থাপকতা', en: 'Plan access controls, monitoring, and recovery as part of the product design.', bn: 'পণ্যের নকশায় প্রবেশাধিকার, পর্যবেক্ষণ ও পুনরুদ্ধারের পরিকল্পনা রাখুন।' },
    { icon: TrendingUp, title: 'Designed to grow', titleBn: 'প্রবৃদ্ধির জন্য নকশা', en: 'Build maintainable systems that can handle more users and workflows as demand grows.', bn: 'চাহিদা বাড়লে আরও ব্যবহারকারী ও কর্মপ্রবাহ সামলাতে পারে এমন রক্ষণাবেক্ষণযোগ্য সিস্টেম তৈরি করুন।' },
];

const milestones = [
    { year: '2026', title: 'International delivery', titleBn: 'আন্তর্জাতিক প্রকল্প', en: 'Develop a repeatable process for delivering software across time zones, with clear scopes and regular reviews.', bn: 'স্পষ্ট কাজের পরিধি ও নিয়মিত পর্যালোচনার মাধ্যমে বিভিন্ন সময় অঞ্চলে সফটওয়্যার সরবরাহের প্রক্রিয়া গড়ে তোলা।' },
    { year: '2027', title: 'Product portfolio', titleBn: 'পণ্যের পোর্টফোলিও', en: 'Develop software products for recurring needs in booking, inventory, and business operations.', bn: 'বুকিং, মজুত ও ব্যবসায়িক কার্যক্রমের পুনরাবৃত্ত চাহিদার জন্য সফটওয়্যার পণ্য তৈরি করা।' },
    { year: '2028', title: 'Applied AI in Bangladesh', titleBn: 'বাংলাদেশে প্রয়োগভিত্তিক এআই', en: 'Work toward a dedicated team for evaluating and building automation tools.', bn: 'অটোমেশন টুল মূল্যায়ন ও নির্মাণের জন্য একটি নিবেদিত দল গড়ে তোলার লক্ষ্যে কাজ করা।' },
    { year: '2029', title: 'Grow adoption', titleBn: 'ব্যবহার বাড়ানো', en: 'Improve onboarding and support as more teams use the software.', bn: 'আরও দল সফটওয়্যার ব্যবহার করলে অনবোর্ডিং ও সহায়তা উন্নত করা।' },
    { year: '2030', title: 'Grow from Bangladesh', titleBn: 'বাংলাদেশ থেকে বিশ্বে', en: 'Build a software company that can serve more businesses internationally while keeping engineering and delivery rooted in Bangladesh.', bn: 'প্রকৌশল ও প্রকল্প পরিচালনা বাংলাদেশে রেখে আরও আন্তর্জাতিক ব্যবসাকে সেবা দেওয়ার সক্ষমতা গড়ে তোলা।' },
];

export function Vision2030Page() {
    const { language } = useData();
    const bn = language === 'bn';

    return (
        <article className="rq-vision">
            <SEO title="Vision 2030" description="Explore RizQara Tech’s goals for software products, practical AI, and international delivery from Bangladesh through 2030." canonical="https://www.rizqara.tech/vision-2030" />
            <header className="rq-vision-hero">
                <div>
                    <p className="rq-vision-label">{bn ? 'রিজকারা টেকের পরিকল্পনা' : 'RizQara Tech roadmap'}</p>
                    <h1>{bn ? 'ভিশন ২০৩০' : 'Vision 2030'}</h1>
                    <p>{bn ? 'বাংলাদেশ থেকে আরও কার্যকর সফটওয়্যার পণ্য তৈরি করা এবং বিশ্বের আরও দলের সঙ্গে কাজ করা।' : 'Build more useful software products from Bangladesh and deliver them to more teams around the world.'}</p>
                    <a className="rq-vision-button" href="#vision-roadmap">{bn ? 'রোডম্যাপ দেখুন' : 'Explore the roadmap'}</a>
                </div>
                <div className="rq-vision-year" aria-hidden="true">2030</div>
            </header>

            <section aria-labelledby="vision-goals">
                <h2 id="vision-goals">{bn ? '২০৩০ সালের লক্ষ্য' : '2030 ambitions'}</h2>
                <p>{bn ? 'ভবিষ্যতের জন্য নির্ধারিত লক্ষ্য।' : 'Long-term targets for adoption, product development, and international reach.'}</p>
                <dl className="rq-vision-grid rq-vision-goals">
                    {goals.map(goal => <div key={goal.value}><dt>{bn ? goal.bn : goal.en}</dt><dd>{goal.value}</dd></div>)}
                </dl>
            </section>

            <section aria-labelledby="vision-priorities">
                <h2 id="vision-priorities">{bn ? 'প্রকৌশলের অগ্রাধিকার' : 'Engineering priorities'}</h2>
                <div className="rq-vision-grid">
                    {pillars.map(pillar => (
                        <div key={pillar.title}>
                            <span className="rq-vision-icon"><pillar.icon size={22} aria-hidden="true" /></span>
                            <h3>{bn ? pillar.titleBn : pillar.title}</h3>
                            <p>{bn ? pillar.bn : pillar.en}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section id="vision-roadmap" aria-labelledby="vision-roadmap-title">
                <h2 id="vision-roadmap-title">{bn ? 'সামনের পথ' : 'The roadmap ahead'}</h2>
                <ol className="rq-vision-timeline">
                    {milestones.map(item => (
                        <li key={item.year}>
                            <span>{item.year}</span>
                            <div><h3>{bn ? item.titleBn : item.title}</h3><p>{bn ? item.bn : item.en}</p></div>
                        </li>
                    ))}
                </ol>
            </section>

            <section className="rq-vision-contact" aria-labelledby="vision-contact-title">
                <h2 id="vision-contact-title">{bn ? 'আপনার প্রকল্প নিয়ে কথা বলি' : 'Let’s talk about your project'}</h2>
                <Link className="rq-vision-button" to="/contact">{bn ? 'যোগাযোগ করুন' : 'Contact our team'}</Link>
            </section>
        </article>
    );
}
