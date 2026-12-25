import { useEffect, useState } from 'react';
import { Facebook, Instagram, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../utils/api';
import { officialSocialLinks } from '../../data/social-links';
import { useData } from '../../context/DataContext';
import { SEO } from '../SEO';
import '../../styles/instagram-updates.css';

export type InstagramPost = {
    id: string;
    caption: string;
    image?: string;
    permalink: string;
    type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
    timestamp: string;
    source?: 'instagram' | 'facebook';
};

export function InstagramUpdates({ preview = false }: { preview?: boolean }) {
    const bn = useData().language === 'bn';
    const [posts, setPosts] = useState<InstagramPost[]>([]);
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
    const Heading = preview ? 'h2' : 'h1';

    useEffect(() => {
        const controller = new AbortController();
        apiRequest('instagram/feed', { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]) })
            .then(response => response.json())
            .then(({ posts }) => { setPosts(posts); setStatus('ready'); })
            .catch(() => { if (!controller.signal.aborted) setStatus('error'); });
        return () => controller.abort();
    }, []);

    if (preview && !posts.length) return null;

    return (
        <section className={`rq-instagram container mx-auto px-6${preview ? '' : ' rq-instagram-page'}`}>
            {!preview && <SEO title="Instagram Updates | RizQara Tech"
                description="See the latest Instagram updates, project highlights, and news from RizQara Tech."
                canonical="https://www.rizqara.tech/updates" />}
            <header>
                <div>
                    <Heading>{posts.some(post => post.source === 'facebook')
                        ? (bn ? 'ইনস্টাগ্রাম ও ফেসবুকের পোস্ট' : 'Latest from Instagram and Facebook')
                        : (bn ? 'ইনস্টাগ্রামের সর্বশেষ পোস্ট' : 'Latest from Instagram')}</Heading>
                    <p>{bn ? 'রিজকারা টেকের প্রজেক্ট, একাডেমি ও টিমের খবর।' : 'Project highlights, Academy updates, and news from the RizQara Tech team.'}</p>
                </div>
                {preview ? <Link to="/updates"> {bn ? 'সব আপডেট' : 'All updates'}</Link>
                    : <a href={officialSocialLinks.instagram} target="_blank" rel="noopener noreferrer">@rizqaratech</a>}
            </header>
            {posts.length > 0 ? <div className="rq-instagram-grid">
                {(preview ? posts.slice(0, 3) : posts).map(post => (
                    <a key={post.id} className="rq-instagram-card" href={post.permalink} target="_blank" rel="noopener noreferrer">
                        <div className="rq-instagram-media">
                            {post.source === 'facebook' ? <Facebook size={28} aria-hidden="true" /> : <Instagram size={28} aria-hidden="true" />}
                            {post.image && <img src={post.image} alt="" loading="lazy" decoding="async"
                                referrerPolicy="no-referrer" onError={event => { event.currentTarget.style.display = 'none'; }} />}
                            {post.type === 'VIDEO' && <span><Play size={17} aria-hidden="true" /></span>}
                        </div>
                        <div className="rq-instagram-copy">
                            <time dateTime={post.timestamp}>{new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en', { dateStyle: 'medium', timeZone: 'Asia/Dhaka' }).format(new Date(post.timestamp))}</time>
                            {post.caption && <p>{post.caption}</p>}
                            <strong>{post.source === 'facebook' ? (bn ? 'ফেসবুকে দেখুন' : 'View on Facebook') : (bn ? 'ইনস্টাগ্রামে দেখুন' : 'View on Instagram')}</strong>
                        </div>
                    </a>
                ))}
            </div> : <p className="rq-instagram-empty" role="status">{status === 'loading'
                ? (bn ? 'পোস্ট লোড হচ্ছে…' : 'Loading updates…')
                : status === 'error' ? (bn ? 'এখন পোস্ট লোড করা যাচ্ছে না।' : 'Updates are temporarily unavailable. Visit @rizqaratech for the latest posts.')
                    : (bn ? 'সর্বশেষ পোস্ট দেখতে ইনস্টাগ্রামে যান।' : 'Visit @rizqaratech for the latest posts while the website feed is being connected.')}</p>}
        </section>
    );
}
