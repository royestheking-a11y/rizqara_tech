import { TwoTone } from '../TwoTone';
import { BlogJournal } from './BlogJournal';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Pause, ArrowRight } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { getSlug } from '../../utils/content';
import { techStack } from '../../data/techStack';
import '../../styles/home-editorial.css';
import '../../styles/home-trust.css';
export function EditorialSection({ kind }: { kind: 'videos' | 'blogs' }) {
 const { videos, language, secondaryLoading } = useData();
 const bn = language === 'bn';
 if (kind === 'blogs') return <BlogJournal preview />;

 return (
  <section className="rq-motion container mx-auto px-6" id="latest-insights">
   <header>
    <div>
     <span className="rq-motion-eyebrow">{bn ? 'রিজকারা ভিডিও' : 'RIZQARA IN MOTION'}</span>
     <h2 className="rq-title"><TwoTone text={bn ? 'আমাদের কাজ চলতে দেখুন।' : 'Watch our work in action.'} /></h2>
     <p>{bn ? 'ছোট ভিডিওতে দেখুন আমাদের বানানো অ্যাপ আর ওয়েবসাইট কীভাবে চলে।' : 'Short videos of the apps and websites we have made.'}</p>
    </div>
    <Link to="/videos">{bn ? 'সব ভিডিও' : 'All videos'} <ArrowRight size={15} aria-hidden="true" /></Link>
   </header>
   {videos.length ? <div className="rq-motion-grid">
    {videos.slice(0, 6).map(video => {
     // Titles come from YouTube, where the company name is added at the end.
     const title = ((bn && video.title_bn) || video.title).replace(/\s*[-|–]\s*(rizqara tech|রিজকারা? টেক)\s*$/i, '').trim();
     return (
      <Link className="rq-motion-card" key={video.id} to={`/videos/${getSlug(video)}`}>
       <span className="rq-motion-screen">
        <img src={video.thumbnail} alt="" width="1280" height="720" loading="lazy" decoding="async" />
        <span className="rq-motion-play"><Play fill="currentColor" aria-hidden="true" /></span>
       </span>
       <span className="rq-motion-kind">{((bn && video.category_bn) || video.category || (bn ? 'ভিডিও' : 'Video')).trim()}</span>
       <h3>{title}</h3>
       <span className="rq-motion-more">{bn ? 'ভিডিও দেখুন' : 'Watch this video'}</span>
      </Link>
     );
    })}
   </div> : <p role="status">{secondaryLoading ? (bn ? 'ভিডিও লোড হচ্ছে…' : 'Loading videos…') : (bn ? 'শীঘ্রই নতুন ভিডিও আসছে।' : 'New videos are coming soon.')}</p>}
  </section>
 );
}
const groups=[{label:'All',start:0,end:100},{label:'Design',start:0,end:4},{label:'Engineering',start:4,end:15},{label:'Cloud & AI',start:15,end:100}];
export function TechnologyExperience(){const {language}=useData();const bn=language==='bn';const [group,setGroup]=useState(0),[paused,setPaused]=useState(false),[visible,setVisible]=useState(false),[allTools,setAllTools]=useState(false);const root=useRef<HTMLElement>(null);
 useEffect(()=>{const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.1});if(root.current)observer.observe(root.current);return()=>observer.disconnect();},[]);
 const shown=techStack.slice(groups[group].start,groups[group].end);
 return <section ref={root} id="technology" className={`rq-tech-experience container mx-auto px-6 ${paused||!visible?'rq-tech-paused':''}`}><div className="rq-tech-panel"><div className="rq-tech-intro"><span className="rq-ed-eyebrow">RIZQARA / ENGINEERING ECOSYSTEM</span><h2 className="rq-title"><TwoTone text={bn?'প্রযুক্তি একসাথে। সম্ভাবনা অসীম।':'Built with purpose. Connected by design.'} /></h2><p>{bn?'ডিজাইন থেকে ডেপ্লয়মেন্ট—আমাদের প্রযুক্তির জগৎ দেখুন।':'Our Tech Stack — explore the tools that connect design, engineering, cloud infrastructure, and intelligence.'}</p><div className="rq-tech-orbit" aria-hidden="true"><i/><i/><i/><div>RQ<span>TECH CORE</span></div><b className="rq-tech-satellite satellite-a">&lt;/&gt;</b><b className="rq-tech-satellite satellite-b">AI</b><b className="rq-tech-satellite satellite-c">UI</b></div><button className="rq-tech-pause" aria-pressed={paused} onClick={()=>setPaused(v=>!v)}>{paused?<Play size={14}/>:<Pause size={14}/>} {paused?'Resume motion':'Pause motion'}</button></div><div className="rq-tech-library"><div className="rq-tech-filters" aria-label="Filter technologies">{groups.map((g,i)=><button key={g.label} aria-pressed={group===i} onClick={()=>setGroup(i)}>{g.label}</button>)}</div><div className="rq-tech-grid" data-all={allTools}>{shown.map(t=><div className="rq-tech-tile" key={t.name}><div>{t.logo}</div><span>{t.name}</span></div>)}</div>{shown.length>9&&<button type="button" className="rq-tech-more" aria-expanded={allTools} onClick={()=>setAllTools(v=>!v)}>{allTools?(bn?'কম দেখুন':'Show fewer'):(bn?`আরও ${(shown.length-9).toLocaleString('bn-BD')}টি দেখুন`:`Show ${shown.length-9} more`)}</button>}<div className="rq-tech-footnote"><span>DESIGN → BUILD → CONNECT → DEPLOY</span><Link to="/services">Explore our capabilities</Link></div></div></div></section>;
}
