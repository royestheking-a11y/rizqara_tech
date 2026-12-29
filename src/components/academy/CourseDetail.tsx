import { picture } from '../../utils/picture';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import { SEO } from '../SEO';
import { TwoTone } from '../TwoTone';
import { CourseCard } from './CourseCard';
import { FreeLessons } from './FreeLessons';
import { catalogCourses, courseCover, courseGroups, courseSeo, levels, type CatalogCourse } from './courses';

export function CourseDetail({ course, bn }: { course: CatalogCourse; bn: boolean }) {
  const t = (value: { en: string; bn: string }) => (bn ? value.bn : value.en);
  const seo = courseSeo(course);
  const related = [...catalogCourses.filter(item => item.group === course.group), ...catalogCourses.filter(item => item.group !== course.group)]
    .filter(item => item.slug !== course.slug).slice(0, 3);
  return (
    <main className="rq-academy rq-course">
      <SEO title={seo.title} description={seo.description} canonical={seo.url} image={seo.image} schema={seo.schema} />
      <Link to="/academy" className="rq-academy-card-action"><ArrowLeft size={17} aria-hidden="true" /> {bn ? 'সব কোর্স' : 'All courses'}</Link>
      <header className="rq-course-head">
        <div>
          <p className="rq-academy-meta">{t(courseGroups[course.group])} · {bn ? levels[course.level] : course.level}</p>
          <h1><TwoTone text={t(course.title)} /></h1>
          <p className="rq-course-other" lang={bn ? 'en' : 'bn'}>{bn ? course.title.en : course.title.bn}</p>
          <p>{t(course.summary)}</p>
        </div>
        <img {...picture(courseCover(course.slug), '(max-width: 1000px) 94vw, 900px')} width="800" height="450" alt={bn ? `${course.title.bn}ের ছবি` : `${course.title.en} illustration`} />
      </header>

      <div className="rq-course-body">
        <section aria-labelledby="course-lessons">
          <h2 id="course-lessons">{bn ? 'যা যা শিখবেন' : 'What you will learn'}</h2>
          <ol className="rq-course-lessons">{course.lessons.map(([en, bengali]) => <li key={en}>{bn ? bengali : en}</li>)}</ol>
        </section>
        <aside>
          <section><h2>{bn ? 'কোর্সটি কার জন্য' : 'Who it is for'}</h2><p>{t(course.who)}</p></section>
          <section><h2>{bn ? 'যে প্রজেক্ট তৈরি করবেন' : 'What you will make'}</h2><p>{t(course.project)}</p></section>
          <section><h2>{bn ? 'যেসব টুল ব্যবহার হবে' : 'Tools you will use'}</h2>
            <ul className="rq-course-tools">{course.tools.map(tool => <li key={tool}><Check size={15} aria-hidden="true" /> {tool}</li>)}</ul></section>
        </aside>
      </div>

      <FreeLessons bn={bn} topic={course.title.en} />
      {course.vendor && <p className="rq-course-note">{bn
        ? `এটি RizQara Tech Academy-র নিজস্ব কোর্স। ${course.vendor}-এর সঙ্গে এর কোনো অফিসিয়াল সম্পর্ক নেই।`
        : `This is an independent course by RizQara Tech Academy. It is not affiliated with or endorsed by ${course.vendor}.`}</p>}

      <section className="rq-academy-catalog" aria-labelledby="course-related">
        <h2 id="course-related" className="rq-title"><TwoTone text={bn ? 'আরও কোর্স দেখুন' : 'More courses to explore'} /></h2>
        <ul className="rq-academy-grid">{related.map(item => <CourseCard key={item.slug} course={item} bn={bn} />)}</ul>
      </section>
    </main>
  );
}

