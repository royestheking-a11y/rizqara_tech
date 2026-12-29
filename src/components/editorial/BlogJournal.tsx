import { picture } from '../../utils/picture';
import { TwoTone } from '../TwoTone';
import { useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useData, type BlogPost } from '../../context/DataContext';
import { getSlug } from '../../utils/content';
import '../../styles/home-editorial.css';
import '../../styles/journal.css';

export const articleDate = (date: string, bn: boolean) => /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date))
    : date;

function BlogCard({ post, bn, featured = false }: { post: BlogPost; bn: boolean; featured?: boolean }) {
    return (
        <Link className={`rq-ed-card rq-journal-card${featured ? ' rq-journal-feature' : ''}`} to={`/blog/${getSlug(post)}`}>
            <div className="rq-ed-art">
                <img {...picture(post.image, featured ? '(max-width: 1000px) 94vw, 650px' : '(max-width: 700px) 120px, 420px')} alt="" width="1200" height="800" loading="lazy" decoding="async" />
            </div>
            <div className="rq-ed-copy">
                <div className="rq-ed-meta">
                    <span>{(bn && post.category_bn) || post.category}</span>
                    <time dateTime={/^\d{4}-\d{2}-\d{2}$/.test(post.date) ? post.date : undefined}>{articleDate(post.date, bn)}</time>
                </div>
                <h3>{(bn && post.title_bn) || post.title}</h3>
                <p>{(bn && post.excerpt_bn) || post.excerpt}</p>
                <span className="rq-ed-read">{bn ? 'নিবন্ধ পড়ুন' : 'Read article'} <ArrowRight size={16} aria-hidden="true" /></span>
            </div>
        </Link>
    );
}

export function BlogJournal({ preview = false }: { preview?: boolean }) {
    const { blogs, language, secondaryLoading } = useData();
    const [filter, setFilter] = useState('all');
    const [query, setQuery] = useState('');
    const bn = language === 'bn';
    const Heading = preview ? 'h2' : 'h1';
    const isoDate = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : '';
    const sorted = [...blogs].sort((a, b) => isoDate(b.date).localeCompare(isoDate(a.date)));
    const categories = [...new Map(sorted.map(post => [post.category, (bn && post.category_bn) || post.category]))];
    const items = preview ? sorted.slice(0, 7) : sorted.filter(post => {
        return (filter === 'all' || post.category === filter) &&
            [post.title, post.title_bn, post.excerpt, post.excerpt_bn, post.category, post.category_bn]
                .join(' ').toLowerCase().includes(query.trim().toLowerCase());
    });

    return (
        <section className={`rq-editorial rq-journal container mx-auto px-6${preview ? '' : ' rq-journal-page'}`} id={preview ? 'tech-blog' : undefined}>
            <header>
                <div>
                    <Heading className="rq-title"><TwoTone text={bn ? 'রিজকারা জার্নাল' : 'RizQara Journal'} /></Heading>
                    <p>{bn ? 'কোন কাজে কত খরচ, অনলাইনে ব্যবসা কীভাবে করবেন, আর এআই কোথায় কাজে লাগে।' : 'What software costs, how to sell online, and where AI really helps.'}</p>
                </div>
                {preview && <Link to="/blog">{bn ? 'সব নিবন্ধ' : 'All articles'}</Link>}
            </header>
            {!preview && (
                <div className="rq-journal-tools">
                    <div className="rq-journal-tabs" aria-label={bn ? 'নিবন্ধের ধরন' : 'Article type'}>
                        {[
                            ['all', bn ? 'সব নিবন্ধ' : 'All articles'],
                            ...categories,
                        ].map(([id, label]) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}
                    </div>
                    <label className="rq-journal-search">
                        <Search size={17} aria-hidden="true" />
                        <input value={query} onChange={event => setQuery(event.target.value)}
                            aria-label={bn ? 'নিবন্ধ খুঁজুন' : 'Search articles'} placeholder={bn ? 'নিবন্ধ খুঁজুন' : 'Search articles'} />
                    </label>
                </div>
            )}
            {items.length > 0 ? (
                <div className="rq-journal-grid">
                    {items.map((post, index) => <BlogCard key={post.id} post={post} bn={bn} featured={preview && index === 0} />)}
                </div>
            ) : <p role="status">{secondaryLoading ? (bn ? 'লোড হচ্ছে…' : 'Loading articles…') : (bn ? 'কোনো নিবন্ধ পাওয়া যায়নি।' : 'No matching articles.')}</p>}
        </section>
    );
}
