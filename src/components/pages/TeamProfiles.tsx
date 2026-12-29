import { picture } from '../../utils/picture';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, BriefcaseBusiness, Linkedin, Mail, MessageSquare, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useData, type TeamMember } from '../../context/DataContext';
import { SEO } from '../SEO';
import '../../styles/team-profiles.css';

export function TeamAvatar({ member }: { member: TeamMember }) {
    const [failed, setFailed] = useState('');
    const initials = member.name.split(' ').slice(0, 2).map(part => part[0]).join('');
    return (
        <span className="rq-team-avatar notranslate" translate="no" aria-hidden="true">
            {member.image && failed !== member.image
                ? <img {...picture(member.image, '120px')} alt="" width="120" height="120" loading="lazy" onError={() => setFailed(member.image!)} />
                : initials}
        </span>
    );
}

// The round cards use a close crop; the profile page has room for the whole photo.
const wholePhoto: Record<string, string> = { '/muhammad-sami.webp': '/muhammad-sami-portrait.webp' };

/** Takes the hidden side out of the tab order. React 18 has no `inert` prop, so it goes on as a plain attribute. */
const away = (hidden: boolean) => (hidden ? { inert: '' } : {});

/** One person. The front says who they are, the back says what they do. A mouse turns it by pointing, a finger or key by pressing. */
function TeamCard({ member, bn }: { member: TeamMember; bn: boolean }) {
    const [open, setOpen] = useState(false);
    const pressed = useRef(false);
    const link = useRef<HTMLAnchorElement>(null);
    useEffect(() => {
        if (open && pressed.current) link.current?.focus({ preventScroll: true });
        pressed.current = false;
    }, [open]);
    return (
        <li className="rq-flip" data-open={open || undefined}
            onPointerEnter={event => { if (event.pointerType === 'mouse') setOpen(true); }}
            onPointerLeave={event => { if (event.pointerType === 'mouse') setOpen(false); }}
            onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
            onKeyDown={event => { if (event.key === 'Escape') setOpen(false); }}>
            <div className="rq-flip-turn">
                <button type="button" className="rq-flip-front" {...away(open)} aria-expanded={open} onClick={() => { pressed.current = true; setOpen(true); }}>
                    <TeamAvatar member={member} />
                    <strong>{member.name}</strong>
                    <span>{(bn && member.roleBn) || member.role}</span>
                </button>
                <div className="rq-flip-back" {...away(!open)} onClick={() => setOpen(false)}>
                    <h3>{member.name}</h3>
                    <p>{(bn && member.bioBn) || member.bio}</p>
                    {member.focus.length > 0 && <ul>{member.focus.slice(0, 3).map(item => <li key={item}>{item}</li>)}</ul>}
                    <Link ref={link} to={`/${member.slug}`}>{bn ? 'প্রোফাইল দেখুন' : 'View profile'}</Link>
                </div>
            </div>
        </li>
    );
}

export function TeamSection() {
    const { language, teamMembers } = useData();
    return (
        <ul className="rq-team-grid">
            {teamMembers.map(member => <TeamCard key={member.slug} member={member} bn={language === 'bn'} />)}
        </ul>
    );
}

export function TeamPage() {
    const { language } = useData();
    const bn = language === 'bn';
    return (
        <div className="rq-team-page">
            <SEO title="Meet the Team | RizQara Tech" description="Meet the people behind RizQara Tech and learn about their roles and areas of focus." canonical="https://www.rizqara.tech/team" />
            <header>
                <h1>{bn ? 'আমাদের টিম' : 'Meet the team'}</h1>
                <p>{bn ? 'রিজকারা টেকের সদস্যদের প্রোফাইল ও কাজের ক্ষেত্র দেখুন।' : 'Get to know the people who lead, design, build, and market our work.'}</p>
            </header>
            <TeamSection />
        </div>
    );
}

export function TeamProfile({ slug }: { slug: string }) {
    const { language, teamMembers } = useData();
    const member = teamMembers.find(item => item.slug === slug)!;
    const [failed, setFailed] = useState('');
    const photo = member.image && failed !== member.image ? wholePhoto[member.image] || member.image : '';
    const bn = language === 'bn';
    const role = (bn && member.roleBn) || member.role;
    const bio = (bn && member.bioBn) || member.bio;
    const url = `https://www.rizqara.tech/${member.slug}`;
    const companyEmail = 'rizqaratech@gmail.com';
    const officePhone = '+8801343042761';
    const email = member.email || companyEmail;
    const phone = (member.phone || officePhone).replace(/[^+\d]/g, '');
    const displayedPhone = member.phone || '+880 1343-042761';

    return (
        <article className="rq-team-profile">
            <SEO title={`${member.name} — ${member.role} | RizQara Tech`} description={bio} canonical={url}
                image={member.image ? new URL(member.image, 'https://www.rizqara.tech').href : undefined}
                schema={{ '@context': 'https://schema.org', '@type': 'Person', name: member.name, jobTitle: member.role, url,
                    worksFor: { '@type': 'Organization', name: 'RizQara Tech', url: 'https://www.rizqara.tech' },
                    ...(member.linkedin ? { sameAs: [member.linkedin] } : {}) }} />
            <Link to="/team" className="rq-profile-back"><ArrowLeft size={16} aria-hidden="true" />{bn ? 'সব সদস্য' : 'All team members'}</Link>
            <header className="rq-profile-header" data-photo={photo ? '' : undefined}>
                {photo
                    ? <img className="rq-profile-photo" {...picture(photo, '(max-width: 700px) 92vw, 480px')} alt={member.name} width="800" height="1000" fetchPriority="high" onError={() => setFailed(member.image!)} />
                    : <TeamAvatar member={member} />}
                <div>
                    <h1>{member.name}</h1>
                    <p className="rq-team-role">{role} · RizQara Tech</p>
                </div>
                <Link className="rq-profile-message" to={`/contact?teamMember=${member.slug}`}>
                    <MessageSquare size={17} aria-hidden="true" />{bn ? 'বার্তা পাঠান' : 'Send a message'}
                </Link>
            </header>
            <div className="rq-profile-layout">
                <div className="rq-profile-panel">
                    <h2>{bn ? 'পরিচিতি' : 'About'}</h2>
                    <p className="rq-profile-bio">{bio}</p>
                    <h2>{bn ? 'বর্তমান ভূমিকা' : 'Current role'}</h2>
                    <div className="rq-profile-current"><BriefcaseBusiness size={18} aria-hidden="true" /><div><strong>{role}</strong><p>RizQara Tech</p></div></div>
                    {member.focus.length > 0 && <>
                        <h2>{bn ? 'কাজের ক্ষেত্র' : 'Areas of focus'}</h2>
                        <ul className="rq-profile-focus">{member.focus.map(item => <li key={item}>{item}</li>)}</ul>
                    </>}
                    {member.story && <Link to={member.story} className="rq-profile-back">{bn ? 'আরও পড়ুন' : 'Read the founder’s story'}</Link>}
                </div>
                <aside className="rq-profile-panel rq-profile-contact">
                    <h2>{bn ? 'যোগাযোগ' : 'Contact'}</h2>
                    <a href={`mailto:${email}?subject=${encodeURIComponent(`For ${member.name}`)}`}>
                        <Mail size={17} aria-hidden="true" /><span>{member.email ? (bn ? 'ইমেইল' : 'Email') : (bn ? 'কোম্পানির ইমেইল' : 'Company email')}<small>{email}</small></span>
                    </a>
                    <a href={`tel:${phone}`}><Phone size={17} aria-hidden="true" /><span>{member.phone ? (bn ? 'ফোন' : 'Phone') : (bn ? 'অফিসে কল করুন' : 'Call the office')}<small>{displayedPhone}</small></span></a>
                    {member.linkedin && <a href={member.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={17} aria-hidden="true" />LinkedIn</a>}
                    {(!member.email || !member.phone) && <p>{bn ? 'কোম্পানির টিম আপনার বার্তা সংশ্লিষ্ট সদস্যের কাছে পৌঁছে দেবে।' : 'The company team can route your inquiry to this member.'}</p>}
                </aside>
            </div>
        </article>
    );
}
