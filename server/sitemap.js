const restaurant=require('../shared/restaurant-service.json');
const {Service,Project,Blog,CaseStudy,Video,Course}=require('./models/Schemas');
const selectedConcepts=require('../src/data/selected-concepts.json');
const archivedConcepts=new Set(require('../src/data/project-concepts.json').map(item=>item.id));
const caseStudies=require('../src/data/case-studies.json');
const catalog=require('../shared/service-catalog.json');
const editorialFallback={blog:require('../src/data/blogs.json'),videos:require('../src/data/videos.json')};
const teamMembers=require('../src/data/team-members.json');
const mergedPages=require('../shared/merged-pages.json');
const pageDates=require('../shared/page-dates.json');
const origin='https://www.rizqara.tech';
const retired=new Set(['/case-studies/rizqara-admin-sign-in','/blog/top-software-companies-in-bangladesh','/services/ai-sales-agent']);
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const slug=title=>title.toLowerCase().normalize('NFKC').trim().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')||'item';
async function sitemap(){
 const paths=['/','/about','/services','/projects','/case-studies','/blog','/videos','/contact','/team','/gallery','/updates','/careers','/founder','/why-choose-us','/guarantee','/vision-2030','/ai-agent','/registered-company','/privacy-policy','/terms-of-service','/estimate','/academy','/academy/responsive-web-sample'];
 const changed=new Map(Object.entries(pageDates)); // a record's own date replaces these
 const stamp=(path,value)=>{const date=new Date(value);if(value&&!Number.isNaN(date.getTime()))changed.set(path,date.toISOString().slice(0,10));};
 const courses = await Course.find({ published: true }).select('id updatedAt').lean();
 paths.push(...require('../shared/courses.json').map(course => '/academy/courses/' + course.slug));
 paths.push(...courses.map(course => '/academy/courses/' + encodeURIComponent(course.id)));
 courses.forEach(course => stamp('/academy/courses/' + encodeURIComponent(course.id), course.updatedAt));
 paths.push(restaurant.path, ...require('../shared/international-pages.json').map(page => page.path));
 paths.push(...teamMembers.map(member=>'/'+member.slug));
 paths.push(...caseStudies.map(item=>'/case-studies/'+item.slug));
 paths.push(...catalog.categories.flatMap(category=>category.offerings.map(item=>'/services/'+item.key)));
 for(const [route,model] of Object.entries({services:Service,projects:Project,blog:Blog,'case-studies':CaseStudy,videos:Video})){
  const records=await model.find().select('id title slug archived status date updatedAt __v').lean();
  const byId = new Map((route === 'projects' ? selectedConcepts : []).map(item => [item.id, item]));
  for (const item of (records.length ? records : editorialFallback[route] || [])) {
   if (route !== 'projects' || byId.has(item.id) || !archivedConcepts.has(item.id) || item.status !== 'Concept' || item.__v > 0) byId.set(item.id, item);
  }
  for(const item of byId.values()) if(item.id&&item.title&&!item.archived&&!mergedPages[route]?.[item.id]){
   const path=`/${route}/${item.slug||`${slug(item.title)}-${item.id.slice(0,8)}`}`;
   paths.push(path);
   stamp(path,item.updatedAt||(route==='blog'?item.date:undefined));
  }
 }
 const offers=await require('./offers').liveOffers();
 if(offers.length)paths.push('/offers',...offers.filter(item=>item.slug).map(item=>'/offers/'+item.slug));
 const events=await require('./events').publicEvents();
 if(events.length)paths.push('/events',...events.filter(item=>item.slug).map(item=>'/events/'+item.slug));
 return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...new Set(paths)].filter(p=>!retired.has(p)).map(p=>`<url><loc>${escape(origin+p)}</loc>${changed.has(p)?`<lastmod>${changed.get(p)}</lastmod>`:''}</url>`).join('')+'</urlset>';
}
module.exports={sitemap};
