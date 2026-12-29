import { picture } from '../../utils/picture';
import { officialSocialLinks } from '../../data/social-links';
import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { ArrowRight, Download, Facebook, Instagram, Search, X } from 'lucide-react';
import { useData, type Course } from '../../context/DataContext';
import { apiRequest } from '../../utils/api';
import { useDialog } from '../../utils/useDialog';
import { SEO } from '../SEO';
import { TwoTone } from '../TwoTone';
import { CourseCard } from '../academy/CourseCard';
import { CourseDetail } from '../academy/CourseDetail';
import { FreeLessons } from '../academy/FreeLessons';
import { catalogCourses, courseCover, courseGroups, coursePath } from '../academy/courses';
import '../../styles/academy.css';

type PublicCourse = Omit<Course, 'downloadUrl' | 'published' | '__v'>;

const featuredCourseId = 'academy-starter-responsive-web';
const samplePath = '/academy/responsive-web-sample';

const socialPages = [
    { name: 'Facebook', url: officialSocialLinks.facebook, Icon: Facebook },
    { name: 'Instagram', url: officialSocialLinks.instagram, Icon: Instagram },
] as const;

function CourseDownload({ course, close, bn }: { course: PublicCourse; close: () => void; bn: boolean }) {
    const dialog = useDialog(true, close);
    const [opened, setOpened] = useState<string[]>([]);
    const [confirmed, setConfirmed] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [download, setDownload] = useState<{ url: string; filename?: string } | null>(null);
    useEffect(() => {
        if (download?.filename) return () => URL.revokeObjectURL(download.url);
    }, [download]);

    async function unlock(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy || !confirmed || opened.length !== socialPages.length) return;
        setBusy(true);
        setError('');
        try {
            const response = await apiRequest(`academy/${encodeURIComponent(course.id)}/download`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ confirmedFollow: true }),
            });
            const { url, resource } = await response.json();
            if (resource) {
                const file = new Blob([resource.content], { type: 'text/markdown;charset=utf-8' });
                setDownload({ url: URL.createObjectURL(file), filename: resource.filename });
            } else {
                setDownload({ url });
            }
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Unable to open the resource. Try again.');
        } finally {
            setBusy(false);
        }
    }

    return createPortal(
        <div className="rq-academy-overlay">
            <div ref={dialog} className="rq-academy-dialog" role="dialog" aria-modal="true" aria-labelledby="academy-download-title" tabIndex={-1}>
                <button className="rq-academy-close" type="button" onClick={close} aria-label={bn ? 'বন্ধ করুন' : 'Close'}><X size={20} /></button>
                <h2 id="academy-download-title">{course.title}</h2>
                {download ? (
                    <div role="status">
                        <p>{bn ? 'কোর্সের লিংক প্রস্তুত।' : 'Your course link is ready.'}</p>
                        <a className="rq-academy-button" href={download.url} download={download.filename} target={download.filename ? undefined : '_blank'} rel="noopener noreferrer">
                            <Download size={17} aria-hidden="true" /> {bn ? 'ডাউনলোড লিংক খুলুন' : download.filename ? 'Download lesson pack' : 'Open course download'}
                        </a>
                    </div>
                ) : (
                    <form onSubmit={unlock}>
                        <p>{bn ? 'দুটি পেজে গিয়ে ফলো করুন, এরপর এখানে নিশ্চিত করুন।' : 'Open and follow both RizQara Tech pages, then return here to confirm.'}</p>
                        <div className="rq-academy-social">
                            {socialPages.map(({ name, url, Icon }) => (
                                <a key={name} href={url} target="_blank" rel="noopener noreferrer" onClick={() => setOpened(current => [...new Set([...current, name])])}>
                                    <Icon size={18} aria-hidden="true" /> {name}
                                </a>
                            ))}
                        </div>
                        <label className="rq-academy-confirm">
                            <input type="checkbox" checked={confirmed} disabled={opened.length !== socialPages.length || busy}
                                onChange={event => setConfirmed(event.target.checked)} />
                            {bn ? 'আমি Facebook ও Instagram-এ ফলো করেছি।' : 'I followed RizQara Tech on Facebook and Instagram.'}
                        </label>
                        {error && <p role="alert" className="rq-academy-error">{error}</p>}
                        <button className="rq-academy-button" type="submit" disabled={!confirmed || opened.length !== socialPages.length || busy}>
                            {busy ? (bn ? 'খোলা হচ্ছে…' : 'Unlocking…') : (bn ? 'কোর্সের লিংক খুলুন' : 'Unlock download')}
                        </button>
                    </form>
                )}
            </div>
        </div>,
        document.body,
    );
}

export function AcademyPage() {
    const { language } = useData();
    const bn = language === 'bn';
    const [courses, setCourses] = useState<PublicCourse[] | null>(null);
    const [error, setError] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const [params] = useSearchParams();
    const { courseId } = useParams();
    const sampleCourse = params.get('course') === 'responsive-website-studio';
    const [query, setQuery] = useState('');
    const [group, setGroup] = useState('');
    const [selected, setSelected] = useState<PublicCourse | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        setError(false);
        apiRequest('academy/catalog', { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]), cache: 'no-store' })
            .then(response => response.json())
            .then(data => {
                if (!Array.isArray(data)) throw new Error('Invalid course catalog');
                if (!controller.signal.aborted) setCourses(data);
            })
            .catch(() => { if (!controller.signal.aborted) setError(true); });
        return () => controller.abort();
    }, [attempt]);

    useEffect(() => {
        if (sampleCourse && courses) document.getElementById('academy-packs-title')?.scrollIntoView();
    }, [sampleCourse, courses]);

    const search = query.trim().toLowerCase();
    const visible = catalogCourses.filter(item => (!group || item.group === group) &&
        [item.title.en, item.title.bn, item.summary.en, item.summary.bn, ...item.tools].join(' ').toLowerCase().includes(search));

    const planned = catalogCourses.find(item => item.slug === courseId);
    const course = courses?.find(item => item.id === courseId);
    const featured = course?.id === featuredCourseId;
    const projectSteps = bn
        ? ['সার্ভিস পেজের কাঠামো তৈরি করুন', 'CSS Grid দিয়ে কার্ড সাজান', 'মোবাইল ও কিবোর্ড দিয়ে পরীক্ষা করুন']
        : ['Structure a service landing page', 'Build the card layout with CSS Grid', 'Test on mobile and with a keyboard'];

    if (planned) return <CourseDetail key={planned.slug} course={planned} bn={bn} />;
    if (courseId) return (
        <main className="rq-academy">
            <Link to="/academy" className="rq-academy-card-action">{bn ? 'সব কোর্স' : 'All courses'}</Link>
            {course ? <>
                <SEO title={course.title + ' | RizQara Tech Academy'} description={course.description}
                    canonical={'https://www.rizqara.tech' + coursePath(course.id)} />
                <header className="rq-academy-hero">
                    <div>
                        <p>{course.category} · {course.level}</p>
                        <h1>{course.title}</h1>
                        <p>{course.description}</p>
                    </div>
                </header>
                <section className="rq-academy-lesson">
                    <h2>{bn ? 'কোর্স উপকরণ' : 'Course materials'}</h2>
                    {featured && <>
                        <p>{bn ? 'শুরু করার জন্য HTML ও CSS-এর প্রাথমিক ধারণা থাকলে সুবিধা হবে।' : 'Before you start, it helps to know basic HTML and CSS.'}</p>
                        <ol>{projectSteps.map(step => <li key={step}>{step}</li>)}</ol>
                    </>}
                    <div className="rq-academy-actions">
                        {featured && <Link className="rq-academy-button" to={samplePath}>{bn ? 'উন্মুক্ত পাঠ শুরু করুন' : 'Start a free lesson'}</Link>}
                        <button className="rq-academy-card-action" type="button" onClick={() => setSelected(course)}>
                            {bn ? 'কোর্স উপকরণ পান' : 'Get course materials'}
                        </button>
                    </div>
                </section>
                {selected?.id === course.id && <CourseDownload key={selected.id} course={selected} bn={bn} close={() => setSelected(null)} />}
            </> : <div className="rq-academy-state" role={error ? 'alert' : 'status'}>
                {error ? <button type="button" className="rq-academy-button" onClick={() => setAttempt(value => value + 1)}>{bn ? 'আবার চেষ্টা করুন' : 'Retry loading the course'}</button>
                    : courses ? (bn ? 'কোর্সটি পাওয়া যায়নি।' : 'Course unavailable.')
                    : (bn ? 'কোর্স লোড হচ্ছে…' : 'Loading course…')}
            </div>}
        </main>
    );

    return (
        <div className="rq-academy">
            <SEO title="RizQara Tech Academy | AI, Coding, Marketing and Design Courses"
                description="Explore 16 courses in AI, web development, digital marketing, SEO and design, explained in Bangla and English, and join our WhatsApp group for free lessons."
                canonical="https://www.rizqara.tech/academy" image="https://www.rizqara.tech/images/academy/courses/ai-agent-course.jpg" />
            <header className="rq-academy-hero">
                <div>
                    <p className="rq-academy-brand">RizQara Tech Academy</p>
                    <h1>{bn ? 'কাজে লাগে এমন দক্ষতা শিখুন' : 'Learn skills you can put to work'}</h1>
                    <p>{bn ? 'এআই, কোডিং, মার্কেটিং ও ডিজাইনের ১৬টি কোর্স। প্রতিটি কোর্সের শেষে নিজের একটি প্রজেক্ট তৈরি হবে।' : '16 courses in AI, coding, marketing and design. You finish each one with a project of your own.'}</p>
                    <div className="rq-academy-actions">
                        <a className="rq-academy-button" href="#academy-catalog-title">{bn ? 'কোর্স দেখুন' : 'Browse courses'} <ArrowRight size={17} aria-hidden="true" /></a>
                        <Link className="rq-academy-card-action" to={samplePath}>{bn ? 'একটি ফ্রি লেসন পড়ুন' : 'Read a free lesson'}</Link>
                    </div>
                </div>
                <div className="rq-academy-fan" aria-hidden="true">
                    {['ai-agent-course', 'digital-marketing-course', 'full-stack-development-course'].map(slug => <img key={slug} {...picture(courseCover(slug), '(max-width: 700px) 70vw, 400px')} alt="" width="800" height="450" />)}
                </div>
            </header>
            <FreeLessons bn={bn} />
            <section aria-labelledby="academy-catalog-title" className="rq-academy-catalog">
                <h2 id="academy-catalog-title" className="rq-title"><TwoTone text={bn ? 'আপনার কোর্স বেছে নিন' : 'Choose your course'} /></h2>
                <div className="rq-academy-filters">
                    <div role="group" aria-label={bn ? 'কোর্সের বিভাগ' : 'Course category'}>
                        {[['', { en: 'All', bn: 'সব' }] as const, ...Object.entries(courseGroups)].map(([id, name]) => (
                            <button key={id} type="button" aria-pressed={group === id} onClick={() => setGroup(id)}>{bn ? name.bn : name.en}</button>
                        ))}
                    </div>
                    <label><Search size={17} aria-hidden="true" /><input type="search" value={query}
                        aria-label={bn ? 'কোর্স খুঁজুন' : 'Search courses'} placeholder={bn ? 'কোর্স খুঁজুন' : 'Search courses'}
                        onChange={event => setQuery(event.target.value)} /></label>
                </div>
                {visible.length ? <ul className="rq-academy-grid">{visible.map(item => <CourseCard key={item.slug} course={item} bn={bn} />)}</ul>
                    : <p role="status" className="rq-academy-state">{bn ? 'কোনো কোর্স পাওয়া যায়নি।' : 'No courses match your search.'}</p>}
            </section>
            {(error || !courses || courses.length > 0) && <section aria-labelledby="academy-packs-title" className="rq-academy-catalog">
                <h2 id="academy-packs-title" className="rq-title"><TwoTone text={bn ? 'এখনই শুরু করুন ফ্রি উপকরণ দিয়ে' : 'Start now with free materials'} /></h2>
                {error ? <div className="rq-academy-state" role="alert">
                    <p>{bn ? 'উপকরণ লোড করা যায়নি।' : 'The materials could not load.'}</p>
                    <button className="rq-academy-button" type="button" onClick={() => setAttempt(value => value + 1)}>{bn ? 'আবার চেষ্টা করুন' : 'Try again'}</button>
                </div> : !courses ? <p role="status" className="rq-academy-state">{bn ? 'লোড হচ্ছে…' : 'Loading…'}</p>
                    : <ul className="rq-academy-packs">
                        {courses.map(item => (
                            <li key={item.id}>
                                {item.image && !item.image.startsWith('/images/services/') && <img {...picture(item.image, '(max-width: 700px) 92vw, 420px')} alt="" width="640" height="360" loading="lazy" />}
                                <p className="rq-academy-meta">{item.category} · {item.level}</p>
                                <h3><Link to={coursePath(item.id)}>{item.title}</Link></h3>
                                <p>{item.description}</p>
                                <button className="rq-academy-card-action" type="button" onClick={() => setSelected(item)}><Download size={17} aria-hidden="true" /> {bn ? 'উপকরণ ডাউনলোড করুন' : 'Get the materials'}</button>
                            </li>
                        ))}
                    </ul>}
            </section>}
            {selected && <CourseDownload key={selected.id} course={selected} bn={bn} close={() => setSelected(null)} />}
        </div>
    );
}
