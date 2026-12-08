import { officialSocialLinks } from '../../data/social-links';
import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { ArrowRight, BookOpen, Download, Facebook, Instagram, Search, X } from 'lucide-react';
import { useData, type Course } from '../../context/DataContext';
import { apiRequest } from '../../utils/api';
import { useDialog } from '../../utils/useDialog';
import { SEO } from '../SEO';
import '../../styles/academy.css';

type PublicCourse = Omit<Course, 'downloadUrl' | 'published' | '__v'>;

const featuredCourseId = 'academy-starter-responsive-web';
const samplePath = '/academy/responsive-web-sample';
const coursePath = (id: string) => '/academy/courses/' + encodeURIComponent(id);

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
    const [onlySampleCourse, setOnlySampleCourse] = useState(sampleCourse);
    const [category, setCategory] = useState('');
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
        if (sampleCourse && courses) document.getElementById('academy-catalog-title')?.scrollIntoView();
    }, [sampleCourse, courses]);

    const categories = [...new Set((courses || []).map(course => course.category))];
    const visible = (courses || []).filter(course =>
        (!onlySampleCourse || course.id === featuredCourseId) &&
        (!category || course.category === category) &&
        `${course.title} ${course.description} ${course.level} ${course.category}`.toLowerCase().includes(query.trim().toLowerCase()),
    );

    const course = courses?.find(item => item.id === courseId);
    const featured = course?.id === featuredCourseId;
    const projectSteps = bn
        ? ['সার্ভিস পেজের কাঠামো তৈরি করুন', 'CSS Grid দিয়ে কার্ড সাজান', 'মোবাইল ও কিবোর্ড দিয়ে পরীক্ষা করুন']
        : ['Structure a service landing page', 'Build the card layout with CSS Grid', 'Test on mobile and with a keyboard'];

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
            <SEO title="RizQara Tech Academy | Courses and Learning Resources"
                description="Explore courses and downloadable learning resources from RizQara Tech Academy."
                canonical="https://www.rizqara.tech/academy" />
            <header className="rq-academy-hero">
                <div>
                    <h1>RizQara Tech Academy</h1>
                    <p>{bn ? 'ধাপে ধাপে একটি রেসপনসিভ ওয়েবসাইট তৈরি করুন এবং কাজটি আপনার পোর্টফোলিওতে যোগ করুন।' : 'Build a responsive website step by step and finish with a project you can show in your portfolio.'}</p>
                    <div className="rq-academy-actions">
                        <Link className="rq-academy-button" to={samplePath}>{bn ? 'উন্মুক্ত পাঠ শুরু করুন' : 'Start a free lesson'} <ArrowRight size={17} aria-hidden="true" /></Link>
                        <a className="rq-academy-card-action" href="#academy-catalog-title">{bn ? 'কোর্স দেখুন' : 'Browse courses'}</a>
                    </div>
                </div>
                <img className="rq-academy-preview" src="/images/academy/responsive-web-sample.jpg" width="1080" height="1080" alt={bn ? 'রেসপনসিভ ওয়েবসাইটের নমুনা' : 'Preview of the responsive web design lesson'} />
            </header>
            <section className="rq-academy-path" aria-labelledby="academy-path-title">
                <div>
                    <h2 id="academy-path-title">{bn ? 'রেসপনসিভ ওয়েব ডেভেলপমেন্ট' : 'Responsive Web Development'}</h2>
                    <p>{bn ? 'একটি ছোট ব্যবসার জন্য সার্ভিস পেজ তৈরি করুন।' : 'Build a service landing page for a small business.'}</p>
                    {courses?.some(item => item.id === featuredCourseId) && <Link className="rq-academy-card-action" to={coursePath(featuredCourseId)}>
                        {bn ? 'কোর্সের বিস্তারিত' : 'View course details'} <ArrowRight size={17} aria-hidden="true" />
                    </Link>}
                </div>
                <ol>{projectSteps.map(step => <li key={step}>{step}</li>)}</ol>
            </section>
            <section aria-labelledby="academy-catalog-title" className="rq-academy-catalog">
                <h2 id="academy-catalog-title">{bn ? 'কোর্স ক্যাটালগ' : 'Course catalog'}</h2>
                {error ? <div className="rq-academy-state" role="alert">
                    <p>{bn ? 'কোর্স লোড করা যায়নি।' : 'The course catalog could not load.'}</p>
                    <button className="rq-academy-button" type="button" onClick={() => setAttempt(value => value + 1)}>{bn ? 'আবার চেষ্টা করুন' : 'Try again'}</button>
                </div> : !courses ? <p role="status" className="rq-academy-state">{bn ? 'কোর্স লোড হচ্ছে…' : 'Loading courses…'}</p>
                    : !courses.length ? <p className="rq-academy-state">{bn ? 'নতুন কোর্স প্রকাশ হলে এখানে দেখা যাবে।' : 'New courses will appear here when published.'}</p>
                        : <>
                            {onlySampleCourse && <button className="rq-academy-card-action" type="button" onClick={() => setOnlySampleCourse(false)}>
                                {bn ? 'সব কোর্স দেখুন' : 'Show all courses'}
                            </button>}
                            <div className="rq-academy-filters">
                                <label><Search size={17} aria-hidden="true" /><input type="search" value={query}
                                    aria-label={bn ? 'কোর্স খুঁজুন' : 'Search courses'} placeholder={bn ? 'কোর্স খুঁজুন' : 'Search courses'}
                                    onChange={event => setQuery(event.target.value)} /></label>
                                <select aria-label={bn ? 'কোর্সের বিভাগ' : 'Course category'} value={category} onChange={event => setCategory(event.target.value)}>
                                    <option value="">{bn ? 'সব বিভাগ' : 'All categories'}</option>
                                    {categories.map(item => <option key={item}>{item}</option>)}
                                </select>
                            </div>
                            {visible.length ? <ul className="rq-academy-grid">
                                {visible.map(course => (
                                    <li key={course.id} className="rq-academy-card">
                                        <div className="rq-academy-cover">
                                            {course.image ? <img src={course.image} alt="" width="640" height="360" loading="lazy" />
                                                : <BookOpen size={42} strokeWidth={1.3} aria-hidden="true" />}
                                        </div>
                                        <div className="rq-academy-card-body">
                                            <p className="rq-academy-meta">{course.category} · {course.level}</p>
                                            <h3>{course.title}</h3>
                                            <p>{course.description}</p>
                                            <Link className="rq-academy-card-action" to={coursePath(course.id)}>
                                                {bn ? 'কোর্সের বিস্তারিত' : 'View course details'} <ArrowRight size={17} aria-hidden="true" />
                                            </Link>
                                            <button className="rq-academy-card-action" type="button" onClick={() => setSelected(course)}>
                                                {bn ? 'কোর্স ডাউনলোড করুন' : 'Get course materials'} <ArrowRight size={17} aria-hidden="true" />
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul> : <p role="status" className="rq-academy-state">{bn ? 'কোনো কোর্স পাওয়া যায়নি।' : 'No courses match your filters.'}</p>}
                        </>}
            </section>
            {selected && <CourseDownload key={selected.id} course={selected} bn={bn} close={() => setSelected(null)} />}
        </div>
    );
}
