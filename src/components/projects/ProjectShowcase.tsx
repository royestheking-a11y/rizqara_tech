import type { ReactNode } from 'react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useData } from '../../context/DataContext';
import concepts from '../../data/project-concepts.json';
import { selectedConcepts } from '../../data/selected-concepts';
import { RESTAURANT_CASE } from './DocumentedWork';
import { getSlug } from '../../utils/content';
import '../../styles/project-showcase.css';

const archiveIds = new Set(concepts.map(project => project.id));
const categoryLabels: Record<string, string> = {
  'Mobile App': 'মোবাইল অ্যাপ', Website: 'ওয়েবসাইট', 'Business Software': 'ব্যবসায়িক সফটওয়্যার',
  'Web Application': 'ওয়েব অ্যাপ্লিকেশন', 'E-commerce': 'ই-কমার্স', 'Tablet App': 'ট্যাবলেট অ্যাপ',
  'Web App': 'ওয়েব অ্যাপ', 'AI Automation': 'এআই অটোমেশন', 'UI/UX Design': 'ইউআই/ইউএক্স ডিজাইন', 'Analytics Dashboard': 'অ্যানালিটিক্স ড্যাশবোর্ড',
};

const projectCardCopy = new Map<string, {
  title: string; titleBn?: string; category: string; categoryBn: string; summary: string; summaryBn: string;
}>([
  [RESTAURANT_CASE, {
    title: 'Hot Plate Restaurant',
    titleBn: 'হট প্লেট রেস্তোরাঁ',
    category: 'Restaurant website',
    categoryBn: 'রেস্তোরাঁর ওয়েবসাইট',
    summary: 'Menu browsing, table reservations, and catering requests on one website.',
    summaryBn: 'এক ওয়েবসাইটেই মেনু দেখা, টেবিল বুকিং ও ক্যাটারিংয়ের অনুরোধ।',
  }],
  ['1ylv2p2wb', {
    title: 'RizQara Solution',
    category: 'Retail & POS',
    categoryBn: 'খুচরা বিক্রি ও পিওএস',
    summary: 'Manage checkout, inventory, and sales reports across retail stores.',
    summaryBn: 'একাধিক দোকানের বিক্রি, মজুত ও বিক্রির রিপোর্ট পরিচালনা করুন।',
  }],
  ['7rul8wf6n', {
    title: 'RizQara Extraction',
    category: 'Lead intelligence',
    categoryBn: 'লিড ইন্টেলিজেন্স',
    summary: 'Turn business listings into organized leads you can filter and export.',
    summaryBn: 'ব্যবসার তালিকা থেকে লিড সংগ্রহ, বাছাই ও এক্সপোর্ট করুন।',
  }],
  ['rwvigbe6d', {
    title: 'RizQara University',
    category: 'Education software',
    categoryBn: 'শিক্ষা সফটওয়্যার',
    summary: 'Manage students, courses, exams, and billing in one system.',
    summaryBn: 'একই সিস্টেমে শিক্ষার্থী, কোর্স, পরীক্ষা ও বিলিং পরিচালনা করুন।',
  }],
]);

export function ProjectShowcase({ preview = false, intro }: { preview?: boolean; intro?: ReactNode }) {
  const { projects, caseStudies, language } = useData();
  const bn = language === 'bn';
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [filter, setFilter] = useState('');
  const [limit, setLimit] = useState(12);
  const Heading = preview ? 'h2' : 'h1';

  const curatedIds = new Set(selectedConcepts.map(concept => concept.id));
  const curated = selectedConcepts.flatMap(concept => projects.filter(project => project.id === concept.id));
  const work = projects.filter(project => !curatedIds.has(project.id) &&
    (!archiveIds.has(project.id) || project.status !== 'Concept' || (project.__v ?? 0) > 0));
  // Hot Plate is a case study record, shown here alongside the other projects.
  const restaurant = caseStudies.filter(study => study.id === RESTAURANT_CASE).map(study => ({
    ...study, category: 'Website', status: 'Completed', path: `/case-studies/${getSlug(study)}`,
  }));
  const all = [...restaurant, ...[...work, ...curated].map(project => ({ ...project, path: `/projects/${getSlug(project)}` }))];
  const categories = [...new Set(all.map(project => project.category))];
  const filtered = all.filter(project =>
    (!filter || project.category === filter) &&
    [project.title, project.title_bn, project.description, project.description_bn, project.category, categoryLabels[project.category]]
      .join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  );
  // Fill whole rows on the homepage so no card is left alone beside empty space.
  const shown = preview ? all.slice(0, all.length >= 12 ? 12 : Math.max(3, all.length - all.length % 3)) : filtered.slice(0, limit);

  return (
    <section className={`rq-work rq-portfolio ${preview ? 'rq-work-preview' : 'rq-work-page'} container mx-auto px-6`}>
      {intro && <div className="rq-work-intro">{intro}</div>}
      <header className="rq-work-heading">
        <div>
          <Heading>{bn ? 'নির্বাচিত প্রজেক্ট' : 'Selected projects'}</Heading>
          <p>{bn
            ? 'মোবাইল অ্যাপ, ওয়েবসাইট এবং দৈনন্দিন কাজের সফটওয়্যারের ডিজাইন দেখুন।'
            : 'Explore the interfaces and workflows behind mobile apps, websites, and software for everyday operations.'}</p>
        </div>
        <Link className="rq-work-button" to={preview ? '/projects' : '/case-studies'}>
          {preview ? (bn ? 'সব প্রজেক্ট' : 'All projects') : (bn ? 'কেস স্টাডি' : 'Case studies')}
        </Link>
      </header>
      {!preview && (
        <div className="rq-work-tools">
          <div className="rq-work-tabs" aria-label={bn ? 'প্রজেক্টের ধরন' : 'Project categories'}>
            {['', ...categories].map(category => (
              <button type="button" aria-pressed={filter === category} key={category} onClick={() => {
                setFilter(category);
                setLimit(12);
              }}>
                {category ? (bn ? categoryLabels[category] || category : category) : (bn ? 'সব' : 'All')}
              </button>
            ))}
          </div>
          <label className="rq-work-search">
            <Search size={17} aria-hidden="true" />
            <input type="search" aria-label={bn ? 'প্রজেক্ট খুঁজুন' : 'Search projects'} placeholder={bn ? 'প্রজেক্ট খুঁজুন' : 'Search projects'}
              value={query} onChange={event => { setQuery(event.target.value); setLimit(12); }} />
          </label>
        </div>
      )}
      <div className="rq-work-grid rq-portfolio-cards">
        {shown.map(project => {
          const concept = selectedConcepts.find(item => item.id === project.id);
          const copy = projectCardCopy.get(project.id);
          const category = bn
            ? copy?.categoryBn || project.category_bn || categoryLabels[project.category] || project.category
            : copy?.category || project.category;
          const title = (bn && (copy?.titleBn || project.title_bn)) || copy?.title || project.title;
          const summary = bn
            ? copy?.summaryBn || project.description_bn || project.description
            : copy?.summary || project.description;
          return (
            <Link className="rq-work-card" key={project.id} to={project.path}>
              <div className="rq-work-art">
                <img src={project.image} alt={concept?.imageAlt || title} width="1200" height="800" loading="lazy" decoding="async" />
              </div>
              <div className="rq-work-copy">
                <div className="rq-portfolio-meta">
                  <span className="rq-portfolio-type">{category}</span>
                  {project.status === 'Concept' && (
                    <span className="rq-portfolio-concept">{bn ? 'ডিজাইন কনসেপ্ট' : 'Concept'}</span>
                  )}
                </div>
                <h3>{title}</h3>
                <p>{summary}</p>
                <span className="rq-portfolio-link">
                  {bn ? 'প্রজেক্ট দেখুন' : 'View project'}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
      {!shown.length && <div className="rq-work-empty" role="status">{bn ? 'কোনো প্রজেক্ট পাওয়া যায়নি।' : 'No matching projects.'}</div>}
      {!preview && filtered.length > limit && (
        <button type="button" className="rq-work-more" onClick={() => setLimit(previous => previous + 12)}>
          {bn ? 'আরও প্রজেক্ট দেখুন' : 'Show more projects'}
        </button>
      )}
    </section>
  );
}
