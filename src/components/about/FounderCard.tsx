import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { TeamAvatar } from '../pages/TeamProfiles';
import '../../styles/about-page.css';

/** A name plate that opens the founder's page. */
export function FounderCard({ bn }: { bn: boolean }) {
  const { teamMembers } = useData();
  const founder = teamMembers.find(member => member.story === '/founder') ?? teamMembers[0];
  if (!founder) return null;
  return (
    <Link to="/founder" className="rq-founder-plate">
      <span className="rq-founder-face"><TeamAvatar member={founder} /></span>
      <span className="rq-founder-name">
        <em>{bn ? 'প্রতিষ্ঠাতা' : 'Founder'}</em>
        <strong>{bn && founder.name === 'Md Mizanur Rahman' ? 'মোঃ মিজানুর রহমান' : founder.name}</strong>
        <small>{bn ? 'রিজকারা টেক, ২০২৪ থেকে' : 'RizQara Tech, since 2024'}</small>
      </span>
      <span className="rq-founder-open">{bn ? 'পরিচয় দেখুন' : 'Meet the founder'}</span>
    </Link>
  );
}
