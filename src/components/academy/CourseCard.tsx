import { picture } from '../../utils/picture';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { courseCover, courseGroups, coursePath, levels, type CatalogCourse } from './courses';

export function CourseCard({ course, bn }: { course: CatalogCourse; bn: boolean }) {
  const title = bn ? course.title.bn : course.title.en;
  return (
    <li className="rq-academy-card">
      <img className="rq-academy-cover" {...picture(courseCover(course.slug), '(max-width: 700px) 92vw, 420px')} alt="" width="800" height="450" loading="lazy" decoding="async" />
      <div className="rq-academy-card-body">
        <p className="rq-academy-meta">{bn ? courseGroups[course.group].bn : courseGroups[course.group].en} · {bn ? levels[course.level] : course.level}</p>
        <h3><Link to={coursePath(course.slug)}>{title}</Link></h3>
        <p>{bn ? course.summary.bn : course.summary.en}</p>
        <span className="rq-academy-card-action" aria-hidden="true">{bn ? 'কোর্সের বিস্তারিত' : 'View course details'} <ArrowRight size={17} /></span>
      </div>
    </li>
  );
}
