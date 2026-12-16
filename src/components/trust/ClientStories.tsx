import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { clientStories, workingPrinciples, type ClientStory } from '../../data/client-stories';
import { ProductMockup } from './ProductMockup';

function StoryVisual({ story, bn }: { story: ClientStory; bn: boolean }) {
  if (story.screenshot) {
    return <img src={story.screenshot} alt={story.screenshotAlt ? (bn ? story.screenshotAlt.bn : story.screenshotAlt.en) : ''} width="1200" height="800" loading="lazy" decoding="async" />;
  }
  return <>
    <ProductMockup variant={story.variant} label={story.mockupLabel} title={bn ? `${story.title.bn}: নমুনা ডিজাইন` : `${story.title.en}: illustrative design`} />
    <span className="rq-story-caption">{bn ? 'নমুনা ডিজাইন' : 'Illustrative design'}</span>
  </>;
}

export function ClientStories({ page = false }: { page?: boolean }) {
  const { language } = useData();
  const bn = language === 'bn';
  const t = (v: { en: string; bn: string }) => (bn ? v.bn : v.en);
  const list = page ? clientStories : clientStories.slice(0, 4);
  const Heading = page ? 'h1' : 'h2';

  return (
    <section id="client-stories" data-rq-reveal className="rq-stories container mx-auto px-6" aria-labelledby="rq-stories-title">
      <header className="rq-stories-head">
        <div>
          <span className="rq-stories-eyebrow">{bn ? 'ক্লায়েন্ট কেস স্টাডি' : 'Client case studies'}</span>
          <Heading id="rq-stories-title">{bn ? 'যেভাবে আমরা ব্যবসাগুলোকে সাহায্য করেছি' : "How we've helped businesses run better"}</Heading>
          <p>{bn
            ? 'বাস্তব ব্যবসার জন্য করা বাস্তব প্রজেক্ট। ক্লায়েন্টের নাম শুধু তাদের অনুমতি নিয়ে প্রকাশ করা হয়।'
            : 'Real projects for real businesses. Client names are shared only with their permission.'}</p>
        </div>
        {!page && <Link className="rq-stories-all" to="/case-studies#client-stories">{bn ? 'সব কেস স্টাডি' : 'All case studies'} <ArrowRight size={16} aria-hidden="true" /></Link>}
      </header>

      <div className="rq-stories-grid">
        {list.map((story, i) => (
          <article key={story.id} id={story.id} className={`rq-story ${i === 0 ? 'is-featured' : ''}`}>
            <div className="rq-story-visual"><StoryVisual story={story} bn={bn} /></div>
            <div className="rq-story-body">
              <span className="rq-story-industry">{story.client?.name ? `${story.client.name} · ` : ''}{t(story.industry)}</span>
              <h3>{t(story.title)}</h3>
              <dl>
                <div><dt>{bn ? 'সমস্যা' : 'The problem'}</dt><dd>{t(story.problem)}</dd></div>
                <div><dt>{bn ? 'আমরা যা তৈরি করেছি' : 'What we built'}</dt><dd>{t(story.built)}</dd></div>
                {story.result && <div className="is-result"><dt>{bn ? 'ফলাফল' : 'The result'}</dt><dd>{t(story.result)}</dd></div>}
              </dl>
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
