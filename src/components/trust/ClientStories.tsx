import { picture } from '../../utils/picture';
import { TwoTone } from '../TwoTone';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { clientStories, workingPrinciples } from '../../data/client-stories';

export function ClientStories({ page = false }: { page?: boolean }) {
  const { language } = useData();
  const bn = language === 'bn';
  const t = (v: { en: string; bn: string }) => (bn ? v.bn : v.en);
  const list = page ? clientStories : clientStories.slice(0, 3);
  const Heading = page ? 'h1' : 'h2';

  return (
    <section id="client-stories" data-rq-reveal className="rq-stories container mx-auto px-6" aria-labelledby="rq-stories-title">
      <header className="rq-stories-head">
        <div>
          <span className="rq-stories-eyebrow">{bn ? 'ক্লায়েন্ট কেস স্টাডি' : 'Client case studies'}</span>
          <Heading id="rq-stories-title" className="rq-title"><TwoTone text={bn ? 'যেভাবে আমরা ব্যবসাগুলোকে সাহায্য করেছি' : "How we've helped businesses run better"} /></Heading>
          <p>{bn
            ? 'বাস্তব ব্যবসার জন্য করা বাস্তব প্রজেক্ট। ক্লায়েন্টের নাম শুধু তাদের অনুমতি নিয়ে প্রকাশ করা হয়।'
            : 'Real projects for real businesses. Client names are shared only with their permission.'}</p>
        </div>
        {!page && <Link className="rq-stories-all" to="/case-studies#client-stories">{bn ? 'সব কেস স্টাডি' : 'All case studies'} <ArrowRight size={16} aria-hidden="true" /></Link>}
      </header>

      <div className={`rq-stories-grid ${page ? '' : 'is-compact'}`}>
        {list.map(story => (
          <article key={story.id} id={story.id} className="rq-story">
            <div className="rq-story-visual">
              <img {...picture(story.screenshot ?? story.picture, '(max-width: 700px) 92vw, 420px')} alt={t(story.screenshot ? story.screenshotAlt ?? story.title : story.pictureAlt)} width="1200" height="800" loading="lazy" decoding="async" />
              {!story.screenshot && <span>{bn ? 'নমুনা স্ক্রিন' : 'Example screen'}</span>}
            </div>
            <div className="rq-story-body">
              <div className="rq-story-lead">
              <span className="rq-story-industry">{story.client?.name ? `${story.client.name} · ` : ''}{t(story.industry)}</span>
              <h3>{page ? t(story.title) : <Link to={`/case-studies#${story.id}`}>{t(story.title)}</Link>}</h3>
              </div>
              {page ? <dl>
                <div><dt>{bn ? 'সমস্যা' : 'The problem'}</dt><dd>{t(story.problem)}</dd></div>
                <div><dt>{bn ? 'আমরা যা তৈরি করেছি' : 'What we built'}</dt><dd>{t(story.built)}</dd></div>
                {story.result && <div className="is-result"><dt>{bn ? 'ফলাফল' : 'The result'}</dt><dd>{t(story.result)}</dd></div>}
              </dl> : <p>{t(story.result ?? story.built)}</p>}
            </div>
          </article>
        ))}
      </div>

      <ul className={`rq-principles ${page ? '' : 'is-compact'}`} aria-label={bn ? 'আমরা যেভাবে কাজ করি' : 'How we work'}>
        {workingPrinciples.map(p => (
          <li key={p.title.en}><span className="rq-principle-icon" aria-hidden="true"><Check size={16} /></span><div><strong>{t(p.title)}</strong><p>{t(p.text)}</p></div></li>
        ))}
      </ul>
    </section>
  );
}
