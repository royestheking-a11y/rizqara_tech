import { ArrowRight, Github, Linkedin, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { TeamAvatar } from './TeamProfiles';
import { SEO } from '../SEO';
import '../../styles/founder-page.css';

const site = 'https://www.rizqara.tech';
const github = 'https://github.com/royestheking-a11y';

const copy = {
    en: {
        role: 'Founder of RizQara Tech',
        intro: 'Md Mizanur Rahman founded RizQara Tech in 2024. The team builds websites, apps, and software around the work businesses do every day.',
        profile: 'View professional profile',
        contact: 'Discuss your project',
        story: 'How RizQara Tech began',
        origin: 'Md Mizanur Rahman founded RizQara Tech in Bangladesh in 2024 to build websites, apps, and software for businesses.',
        today: 'His focus today is company strategy and product direction. That means deciding which problems are worth solving, defining what a first release should do, and making sure clients know what they will receive at handover.',
        experience: 'Md Mizanur Rahman has about five years of hands-on software development experience. He leads the AI work at RizQara Tech and is the main person building its AI agents.',
        linkedin: 'LinkedIn profile',
        github: 'GitHub profile',
        email: 'Email RizQara Tech',
        company: 'About RizQara Tech',
        work: 'Explore the work',
        projects: 'Selected projects',
        projectDetail: 'See the websites, mobile apps, and business software in the RizQara portfolio.',
        academy: 'RizQara Tech Academy',
        academyDetail: 'Try a free CSS Grid lesson or browse learning resources for design and automation.',
        getInTouch: 'Get in touch',
        getInTouchDetail: 'For a project inquiry, share what your team does today and what you want to improve.',
    },
    bn: {
        role: 'রিজকারা টেকের প্রতিষ্ঠাতা',
        intro: 'মোঃ মিজানুর রহমান ২০২৪ সালে রিজকারা টেক প্রতিষ্ঠা করেন। এই টিম ব্যবসার দৈনন্দিন কাজের জন্য ওয়েবসাইট, অ্যাপ ও সফটওয়্যার তৈরি করে।',
        profile: 'পেশাগত প্রোফাইল দেখুন',
        contact: 'প্রজেক্ট নিয়ে আলোচনা করুন',
        story: 'রিজকারা টেকের শুরু',
        origin: 'মোঃ মিজানুর রহমান ব্যবসার জন্য ওয়েবসাইট, অ্যাপ ও সফটওয়্যার তৈরির উদ্দেশ্যে ২০২৪ সালে বাংলাদেশে রিজকারা টেক প্রতিষ্ঠা করেন।',
        today: 'এখন তিনি কোম্পানির কৌশল ও পণ্যের দিকনির্দেশনা নিয়ে কাজ করেন। কোন সমস্যার সমাধান দরকার, প্রথম সংস্করণে কী থাকবে এবং হস্তান্তরের সময় ক্লায়েন্ট কী পাবেন, সেসব ঠিক করাই তাঁর কাজ।',
        experience: 'সফটওয়্যার তৈরিতে মোঃ মিজানুর রহমানের প্রায় পাঁচ বছরের হাতে-কলমে অভিজ্ঞতা আছে। রিজকারা টেকের এআই কাজের নেতৃত্ব তিনি দেন, আর এআই এজেন্ট তৈরির মূল কাজটাও তিনিই করেন।',
        linkedin: 'লিংকডইন প্রোফাইল',
        github: 'গিটহাব প্রোফাইল',
        email: 'রিজকারা টেককে ইমেইল করুন',
        company: 'রিজকারা টেক সম্পর্কে',
        work: 'আমাদের কাজ দেখুন',
        projects: 'নির্বাচিত প্রজেক্ট',
        projectDetail: 'রিজকারার ওয়েবসাইট, মোবাইল অ্যাপ ও ব্যবসায়িক সফটওয়্যারের প্রজেক্ট দেখুন।',
        academy: 'রিজকারা টেক একাডেমি',
        academyDetail: 'বিনামূল্যে CSS Grid-এর একটি পাঠ দেখুন বা ডিজাইন ও অটোমেশনের শিক্ষাসামগ্রী খুঁজুন।',
        getInTouch: 'যোগাযোগ করুন',
        getInTouchDetail: 'আপনার টিম কীভাবে কাজ করে এবং কী উন্নত করতে চান, তা আমাদের জানান।',
    },
};

const FounderPage = () => {
    const { language, teamMembers } = useData();
    const bn = language === 'bn';
    const founder = teamMembers.find(member => member.story === '/founder') ?? teamMembers[0];
    const content = bn ? copy.bn : copy.en;
    const portrait = founder.image;
    const portraitUrl = portrait && new URL(portrait, site).href;
    const name = bn && founder.name === 'Md Mizanur Rahman' ? 'মোঃ মিজানুর রহমান' : founder.name;

    return (
        <div className="rq-founder container mx-auto px-6">
            <SEO title={`${name} | ${content.role}`} description={content.intro}
                canonical={site + '/founder'} image={portraitUrl}
                schema={{
                    '@context': 'https://schema.org', '@type': 'ProfilePage',
                    mainEntity: { '@type': 'Person', name: founder.name, jobTitle: 'Founder',
                        sameAs: [founder.linkedin, github].filter(Boolean),
                        url: `${site}/${founder.slug}`, ...(portraitUrl ? { image: portraitUrl } : {}),
                        worksFor: { '@type': 'Organization', name: 'RizQara Tech', url: site } },
                }} />

            <header className="rq-founder-hero">
                <div className="rq-founder-intro">
                    <p className="rq-founder-role">{content.role}</p>
                    <h1>{name}</h1>
                    <p className="rq-founder-lead">{content.intro}</p>
                    <div className="rq-founder-actions">
                        <Link to="/contact" className="rq-founder-primary">{content.contact} <ArrowRight size={18} aria-hidden="true" /></Link>
                        <Link to={`/${founder.slug}`} className="rq-founder-link">{content.profile}</Link>
                    </div>
                </div>
                {portrait ? <img className="rq-founder-portrait" src={portrait} alt={name} width="750" height="750" fetchPriority="high" />
                    : <div className="rq-founder-identity"><TeamAvatar member={founder} /></div>}
            </header>

            <section className="rq-founder-story" aria-labelledby="founder-story">
                <h2 id="founder-story">{content.story}</h2>
                <div>
                    <p>{content.origin}</p>
                    <p>{content.experience}</p>
                    <p>{content.today}</p>
                    <Link className="rq-founder-link" to="/about">{content.company}</Link>
                </div>
            </section>

            <section className="rq-founder-work" aria-labelledby="founder-work">
                <h2 id="founder-work">{content.work}</h2>
                <div className="rq-founder-work-grid">
                    {[
                        { path: '/projects', title: content.projects, summary: content.projectDetail },
                        { path: '/academy', title: content.academy, summary: content.academyDetail },
                    ].map(item => (
                        <Link key={item.path} to={item.path} className="rq-founder-work-card">
                            <div><h3>{item.title}</h3><p>{item.summary}</p></div>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="rq-founder-contact" aria-labelledby="founder-contact">
                <div>
                    <h2 id="founder-contact">{content.getInTouch}</h2>
                    <p>{content.getInTouchDetail}</p>
                </div>
                <div className="rq-founder-actions">
                    <a className="rq-founder-link" href="mailto:rizqaratech@gmail.com"><Mail size={17} aria-hidden="true" /> {content.email}</a>
                    {founder.linkedin && <a className="rq-founder-link" href={founder.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={17} aria-hidden="true" /> {content.linkedin}</a>}
                    <a className="rq-founder-link" href={github} target="_blank" rel="noopener noreferrer"><Github size={17} aria-hidden="true" /> {content.github}</a>
                </div>
            </section>
        </div>
    );
};

export default FounderPage;
