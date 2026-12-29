import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Globe, MapPin } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { SEO } from '../SEO';
import registration from '../../../shared/company-registration.json';
import internationalPages from '../../../shared/international-pages.json';
import '../../styles/company-information.css';

const title = 'Registered Software Company in Bangladesh';
const description = 'RizQara Tech is a private limited company registered in Bangladesh. See our BIN, office address, office hours and how we deliver software projects.';

const markets = [
    { code: 'GB', name: 'United Kingdom', nameBn: 'যুক্তরাজ্য', detail: 'Plan demos during UK mornings and confirm the recurring meeting time when UK clocks change.', detailBn: 'যুক্তরাজ্যের সকাল অনুযায়ী ডেমোর সময় ঠিক করুন এবং ঘড়ির সময় বদলালে নিয়মিত সভার সময় নিশ্চিত করুন।' },
    { code: 'AU', name: 'Australia', nameBn: 'অস্ট্রেলিয়া', detail: 'Share your city and time zone so we can aim for your afternoon and schedule feedback before the next development cycle.', detailBn: 'আপনার শহর ও সময় অঞ্চল জানান, যাতে আপনার বিকেলে ডেমো এবং পরবর্তী উন্নয়ন ধাপের আগে মতামত নেওয়ার সময় ঠিক করা যায়।' },
    { code: 'CA', name: 'Canada', nameBn: 'কানাডা', detail: 'Agree on a review slot in your local time and use written updates to track decisions between meetings.', detailBn: 'স্থানীয় সময়ে পর্যালোচনার একটি সময় ঠিক করুন এবং সভার মাঝে লিখিত আপডেটে সিদ্ধান্তগুলো রাখুন।' },
    { code: 'AE', name: 'United Arab Emirates', nameBn: 'সংযুক্ত আরব আমিরাত', detail: 'Use the daytime overlap with Bangladesh for live reviews. Flag Arabic content or right-to-left layout requirements at kickoff.', detailBn: 'বাংলাদেশের সঙ্গে দিনের মিল থাকা সময়ে সরাসরি পর্যালোচনা করুন। আরবি কনটেন্ট বা ডান থেকে বামে লেআউটের প্রয়োজন শুরুতেই জানান।' },
    { code: 'US', name: 'United States', nameBn: 'যুক্তরাষ্ট্র', detail: 'Share your time zone and preferred meeting window. Use written updates and recorded demos when live meetings are hard to schedule.', detailBn: 'আপনার সময় অঞ্চল ও পছন্দের সভার সময় জানান। সরাসরি সভার সময় মেলানো কঠিন হলে লিখিত আপডেট ও রেকর্ড করা ডেমো ব্যবহার করুন।' },
];

const deliverySteps = [
    { title: 'Scope and kickoff', titleBn: 'কাজের পরিধি ও সূচনা', detail: 'Share your goals, current tools, target launch date, and budget range. Agree on deliverables, milestones, and who approves the work.', detailBn: 'লক্ষ্য, বর্তমান টুল, প্রকাশের সম্ভাব্য তারিখ এবং বাজেট জানান। কাজের ফলাফল, মাইলফলক এবং অনুমোদনের দায়িত্ব ঠিক করুন।' },
    { title: 'Reviews and communication', titleBn: 'পর্যালোচনা ও যোগাযোগ', detail: 'Choose a regular demo time, a feedback channel, and a point of contact. Confirm how changes to scope and timing will be approved.', detailBn: 'ডেমোর নিয়মিত সময়, মতামতের মাধ্যম এবং যোগাযোগের দায়িত্বপ্রাপ্ত ব্যক্তি ঠিক করুন। কাজের পরিধি বা সময়ের পরিবর্তন কীভাবে অনুমোদন হবে তা নিশ্চিত করুন।' },
    { title: 'Launch and handover', titleBn: 'প্রকাশ ও হস্তান্তর', detail: 'Agree on acceptance checks, account and source-code handover, documentation, and any post-launch support included in the project.', detailBn: 'গ্রহণযোগ্যতার পরীক্ষা, অ্যাকাউন্ট ও সোর্স কোড হস্তান্তর, ডকুমেন্টেশন এবং প্রকাশের পর অন্তর্ভুক্ত সহায়তা ঠিক করুন।' },
];

export const RegisteredCompanyPage = () => {
    const { language } = useData();
    const bn = language === 'bn';

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <article className="rq-company-info">
            <SEO title={title} description={description} canonical="https://www.rizqara.tech/registered-company" />
            <header className="rq-company-hero">
                <div>
                    <p className="rq-company-label">{bn ? 'নিবন্ধিত কোম্পানি' : 'Registered company'}</p>
                    <h1>{bn ? 'RizQara Tech সম্পর্কে' : 'About RizQara Tech'}</h1>
                    <p>{bn
                        ? 'আমরা বাংলাদেশ থেকে স্থানীয় ও আন্তর্জাতিক ব্যবসার জন্য ওয়েবসাইট, মোবাইল অ্যাপ এবং কাস্টম সফটওয়্যার তৈরি করি।'
                        : 'We build websites, mobile apps, and custom business software from Bangladesh for local and international teams.'}</p>
                    <Link className="rq-company-button" to="/contact">{bn ? 'প্রকল্প নিয়ে কথা বলুন' : 'Discuss your project'}</Link>
                </div>
                <aside className="rq-company-facts">
                    <MapPin size={24} aria-hidden="true" />
                    <h2>{bn ? 'বাংলাদেশ' : 'Based in Bangladesh'}</h2>
                    <p>{bn ? 'বাড়ি ৩৪, নিকুঞ্জ ২, ঢাকা ও বরিশাল' : 'House 34, Nikunja 2, Dhaka and Barisal'}</p>
                    <p>{bn ? 'রবি–বৃহস্পতি, সকাল ১০টা–বিকেল ৫টা, বাংলাদেশ সময় (UTC+6)' : 'Sunday to Thursday, 10 am–5 pm, Bangladesh time (UTC+6)'}</p>
                    <a href="mailto:rizqaratech@gmail.com">rizqaratech@gmail.com</a>
                    <a href="tel:+8801343042761">+880 1343-042761</a>
                </aside>
            </header>

            <section className="rq-company-section" aria-labelledby="company-registration">
                <h2 id="company-registration">{bn ? 'নিবন্ধনের তথ্য' : 'Registration details'}</h2>
                <p>{bn ? 'RizQara Tech বাংলাদেশে নিবন্ধিত একটি প্রাইভেট লিমিটেড কোম্পানি।' : 'RizQara Tech is a private limited company registered in Bangladesh.'}</p>
                <dl className="rq-company-registration">
                    {[
                        [bn ? 'কোম্পানির নাম' : 'Company name', 'RizQara Tech'],
                        [bn ? 'কোম্পানির ধরন' : 'Company type', bn ? registration.type.bn : registration.type.en],
                        [bn ? 'প্রতিষ্ঠাতা' : 'Founder', 'Md Mizanur Rahman'],
                        [bn ? 'প্রতিষ্ঠার তারিখ' : 'Founded', bn ? '১২ সেপ্টেম্বর ২০২৪' : '12 September 2024'],
                        [bn ? 'বিআইএন (ভ্যাট নিবন্ধন নম্বর)' : 'BIN (VAT registration number)', registration.bin],
                        [bn ? 'বিআইএন ইস্যুর তারিখ' : 'BIN issue date', bn ? registration.issued.bn : registration.issued.en],
                        [bn ? 'বিআইএন কার্যকরের তারিখ' : 'BIN effective date', bn ? registration.effective.bn : registration.effective.en],
                        [bn ? 'ই-টিআইএন' : 'e-TIN', bn ? 'আছে, যাচাইয়ের অনুরোধে দেওয়া হয়' : 'Held, provided for verification on request'],
                        [bn ? 'ঢাকা অফিস' : 'Dhaka office', bn ? 'বাড়ি ৩৪, নিকুঞ্জ ২, ঢাকা, বাংলাদেশ' : 'House 34, Nikunja 2, Dhaka, Bangladesh'],
                        [bn ? 'অফিস সময়' : 'Office hours', bn ? 'রবি–বৃহস্পতি, সকাল ১০টা–বিকেল ৫টা' : 'Sunday to Thursday, 10 am–5 pm'],
                    ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                </dl>
            </section>

            <section className="rq-company-section" aria-labelledby="company-markets">
                <h2 id="company-markets">{bn ? 'আন্তর্জাতিক প্রকল্পে সহযোগিতা' : 'Working together across time zones'}</h2>
                <p>{bn ? 'দূরবর্তী প্রকল্পে কাজের পরিধি, ডেমোর সময় এবং হস্তান্তরের পরিকল্পনা শুরুতেই ঠিক করুন।' : 'For remote projects, we agree on scope, review times, and handover requirements before work begins.'}</p>
                <div className="rq-company-markets">
                    {markets.map(market => (
                        <article key={market.code}>
                            <Globe size={20} aria-hidden="true" />
                            <h3>{bn ? market.nameBn : market.name}</h3>
                            <p>{bn ? market.detailBn : market.detail}</p>
                            {internationalPages.filter(page => page.locale === (market.code === 'US' ? 'en-US' : market.code === 'AE' ? 'en-AE' : '')).map(page => (
                                <Link className="rq-feature-action" key={page.path} to={page.path}>
                                    {bn ? 'প্রকল্পের পরিকল্পনা দেখুন' : 'View regional project guide'}
                                </Link>
                            ))}
                        </article>
                    ))}
                </div>
            </section>

            <section className="rq-company-section" aria-labelledby="company-delivery">
                <h2 id="company-delivery">{bn ? 'প্রকল্প কীভাবে এগোয়' : 'How we deliver a remote project'}</h2>
                <ol className="rq-company-delivery">
                    {deliverySteps.map(step => (
                        <li key={step.title}>
                            <h3>{bn ? step.titleBn : step.title}</h3>
                            <p>{bn ? step.detailBn : step.detail}</p>
                        </li>
                    ))}
                </ol>
            </section>

            <section className="rq-company-letter" aria-labelledby="company-letter-title">
                <div>
                    <p className="rq-company-label">{bn ? 'প্রকাশক: RizQara Tech' : 'Issued by RizQara Tech'}</p>
                    <h2 id="company-letter-title">{bn ? 'কোম্পানি পরিচয়পত্র' : 'Company Identity Letter'}</h2>
                    <p>{bn ? 'সংশ্লিষ্ট সকলের অবগতির জন্য,' : 'To whom it may concern,'}</p>
                    <p>{bn
                        ? 'RizQara Tech বাংলাদেশে নিবন্ধিত একটি প্রাইভেট লিমিটেড সফটওয়্যার কোম্পানি। আমরা স্থানীয় ও আন্তর্জাতিক প্রতিষ্ঠানের জন্য ওয়েবসাইট, মোবাইল অ্যাপ এবং কাস্টম সফটওয়্যার তৈরি করি।'
                        : 'RizQara Tech confirms that it is a private limited software company registered in Bangladesh, providing website development, mobile applications, and custom business software for local and international clients.'}</p>
                    <p>{bn
                        ? 'কোম্পানির পরিচয় যাচাই বা নিবন্ধন নথির অনুরোধের জন্য আমাদের সঙ্গে যোগাযোগ করুন।'
                        : 'For independent verification or supplier onboarding, contact us to request the applicable registration documents.'}</p>
                    <p className="rq-company-letter-signoff">{bn ? 'RizQara Tech-এর পক্ষ থেকে' : 'For RizQara Tech'}</p>
                </div>
                <img src="/images/brand/rizqara-company-seal.png" width={1254} height={1254} loading="lazy" alt={bn ? 'RizQara Tech-এর কোম্পানি সিল' : 'RizQara Tech company seal'} />
            </section>

            <section className="rq-company-verification" aria-labelledby="company-documents">
                <div>
                    <h2 id="company-documents">{bn ? 'কোম্পানির নথি ও সরবরাহকারী যাচাই' : 'Company documents and vendor checks'}</h2>
                    <p>{bn ? 'চুক্তি বা সরবরাহকারী যাচাইয়ের জন্য প্রয়োজনীয় নথির তালিকা আমাদের পাঠান।' : 'Send us the list of documents your procurement team needs for contracting or supplier onboarding.'}</p>
                </div>
                <div>
                    <Link to="/contact">{bn ? 'নথি সম্পর্কে জিজ্ঞাসা করুন' : 'Ask about company documents'}</Link>
                    <Link to="/case-studies">{bn ? 'কেস স্টাডি দেখুন' : 'View case studies'}</Link>
                </div>
            </section>
        </article>
    );
};
