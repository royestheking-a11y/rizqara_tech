// Writes shared/page-dates.json: the last commit date of the files behind each fixed page, for the sitemap.
const { execFileSync } = require('node:child_process');
const { writeFileSync } = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const pages = 'src/components/pages/';
const sources = {
    '/': ['src/data/client-stories.json', 'shared/impact.json', 'shared/site-seo.json', 'shared/commitments.json', 'src/data/carousel.json'],
    '/about': ['src/components/about', 'src/utils/translations.ts', 'src/data/team-members.json'],
    '/contact': ['src/components/premium/UIComponents.tsx'],
    '/services': ['shared/service-catalog.json'],
    '/projects': ['src/data/selected-concepts.json', 'src/data/our-work.json'],
    '/case-studies': ['src/data/case-studies.json', 'src/data/client-stories.json'],
    '/blog': ['src/data/blogs.json'],
    '/videos': ['src/data/videos.json'],
    '/team': ['src/data/team-members.json', pages + 'TeamProfiles.tsx'],
    '/founder': [pages + 'FounderPage.tsx'],
    '/vision-2030': [pages + 'Vision2030Page.tsx'],
    '/ai-agent': [pages + 'AgentLandingPage.tsx'],
    '/registered-company': [pages + 'RegisteredCompanyPage.tsx', 'shared/company-registration.json'],
    '/guarantee': ['shared/commitments.json'],
    '/why-choose-us': ['src/components/trust/WhyChoose.tsx'],
    '/academy': ['shared/courses.json'],
    '/events': ['shared/events.json'],
    '/privacy-policy': ['src/components/LegalPages.tsx'],
    '/terms-of-service': ['src/components/LegalPages.tsx'],
    [require('../shared/restaurant-service.json').path]: ['shared/restaurant-service.json'],
    ...Object.fromEntries(require('../shared/international-pages.json').map(page => [page.path, ['shared/international-pages.json']])),
    ...Object.fromEntries(require('../src/data/team-members.json').map(member => ['/' + member.slug, ['src/data/team-members.json']])),
    ...Object.fromEntries(require('../shared/courses.json').map(course => ['/academy/courses/' + course.slug, ['shared/courses.json']])),
    ...Object.fromEntries(require('../src/data/case-studies.json').map(item => ['/case-studies/' + item.slug, ['src/data/case-studies.json']])),
};
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
if (git('rev-parse', '--is-shallow-repository') === 'true') throw new Error('The dates need the full history. Run: git fetch --unshallow');
const known = {};
const dates = Object.fromEntries(Object.entries(sources).map(([page, files]) => {
    const key = files.join(' ');
    known[key] ??= git('log', '-1', '--format=%cs', '--', ...files);
    if (!known[key]) throw new Error('No history for ' + key);
    return [page, known[key]];
}));
writeFileSync(path.join(root, 'shared/page-dates.json'), JSON.stringify(dates, null, 2) + '\n');
console.log(`Dated ${Object.keys(dates).length} pages`);
