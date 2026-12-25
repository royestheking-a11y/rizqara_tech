import { useEffect, useState } from 'react';
import { Facebook, Instagram, Play } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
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

export function InstagramUpdates() {
    const bn = useData().language === 'bn';
    const [posts, setPosts] = useState<InstagramPost[]>([]);
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
    const [search, setSearch] = useSearchParams();
    const source = search.get('show') === 'facebook' ? 'facebook' : 'instagram';
    const shown = posts.filter(post => (post.source ?? 'instagram') === source);
    const names = { instagram: bn ? 'আমাদের ইনস্টাগ্রাম' : 'Our Instagram', facebook: bn ? 'আমাদের ফেসবুক' : 'Our Facebook' };
    const account = source === 'facebook' ? 'RizQara Tech' : '@rizqaratech';

    useEffect(() => {
        const controller = new AbortController();
        apiRequest('instagram/feed', { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]) })
            .then(response => response.json())
            .then(({ posts }) => { setPosts(posts); setStatus('ready'); })
            .catch(() => { if (!controller.signal.aborted) setStatus('error'); });
        return () => controller.abort();
    }, []);

    return (
        <section className="rq-instagram rq-instagram-page container mx-auto px-6">
            <SEO title="Instagram and Facebook Updates | RizQara Tech"
                description="See the latest Instagram and Facebook updates, project highlights, and news from RizQara Tech."
                canonical="https://www.rizqara.tech/updates" />
            <header>
                <div>
                    <h1>{names[source]}</h1>
                    <p>{bn ? 'রিজকারা টেকের প্রজেক্ট, একাডেমি ও টিমের খবর।' : 'Project highlights, Academy updates, and news from the RizQara Tech team.'}</p>
                </div>
                <a href={officialSocialLinks[source]} target="_blank" rel="noopener noreferrer">{account}</a>
            </header>
            <div className="rq-instagram-sources" role="group" aria-label={bn ? 'কোন পোস্ট দেখবেন' : 'Choose which posts to see'}>
                {(['instagram', 'facebook'] as const).map(name => <button key={name} type="button" className={`is-${name}`} aria-pressed={name === source} onClick={() => setSearch(name === 'facebook' ? { show: name } : {}, { replace: true })}>
                    {name === 'facebook' ? <Facebook size={18} aria-hidden="true" /> : <Instagram size={18} aria-hidden="true" />}{names[name]}
                </button>)}
            </div>
            {shown.length > 0 ? <div className="rq-instagram-grid">
                {shown.map(post => (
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
                : status === 'error' ? (bn ? 'এখন পোস্ট লোড করা যাচ্ছে না।' : `Updates are temporarily unavailable. Visit ${account} for the latest posts.`)
                    : (bn ? `সর্বশেষ পোস্ট দেখতে ${source === 'facebook' ? 'ফেসবুকে' : 'ইনস্টাগ্রামে'} যান।` : `Visit ${account} for the latest posts.`)}</p>}
        </section>
    );
}
