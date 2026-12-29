// Search content for the homepage. No database access: the Vite build also uses this,
// because Vercel serves dist/index.html for "/" without asking the server.
const { home, website, organization: base } = require('../shared/site-seo.json');
const catalog = require('../shared/service-catalog.json');
const { stories } = require('../src/data/client-stories.json');
const commitments = require('../shared/commitments.json');
const impact = require('../shared/impact.json');
const ORIGIN = 'https://www.rizqara.tech';
const organization = { ...base, sameAs: require('../shared/social-profiles.json') };
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const schemaTag = schema => `<script data-rh="true" type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`;
const servicePath = key => key === 'ai-sales-agent' ? '/ai-agent' : `/services/${key}`;
const hidden = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';

const homeTags = () => `<!--home-tags-start--><title>${escapeHTML(home.title)}</title>
<meta data-rh="true" name="description" content="${escapeHTML(home.description)}">
<link data-rh="true" rel="canonical" href="${ORIGIN}/">
<meta data-rh="true" property="og:type" content="website">
<meta data-rh="true" property="og:title" content="${escapeHTML(home.title)}">
<meta data-rh="true" property="og:description" content="${escapeHTML(home.description)}">
<meta data-rh="true" property="og:url" content="${ORIGIN}/">
<meta data-rh="true" property="og:image" content="${ORIGIN}/images/brand/share-card.png">
<meta data-rh="true" name="twitter:card" content="summary_large_image">
${schemaTag([organization, website])}<!--home-tags-end-->`;

const homeMain = () => {
    const services = catalog.categories.map(category => `<article><h3>${escapeHTML(category.title)}</h3><p>${escapeHTML(category.description)}</p><ul>${category.offerings.map(item => `<li><a href="${servicePath(item.key)}">${escapeHTML(item.title)}</a></li>`).join('')}</ul></article>`).join('');
    const caseStudies = stories.map(story => `<article><h3>${escapeHTML(story.title.en)}</h3><p>${escapeHTML(story.problem.en)}</p><p>${escapeHTML(story.built.en)}</p>${story.result ? `<p>${escapeHTML(story.result.en)}</p>` : ''}</article>`).join('');
    const promises = commitments.map(item => `<li><h3>${escapeHTML(item.title.en)}</h3><p>${escapeHTML(item.text.en)} ${escapeHTML(item.proof.en)}.</p></li>`).join('');
    const years = since => Math.floor((Date.now() - Date.parse(since)) / (365.25 * 24 * 60 * 60 * 1000));
    const numbers = impact.map(item => `<li>${item.since ? years(item.since) : item.value}${item.suffix} ${escapeHTML(item.en)}</li>`).join('');
    const links = [['/services', 'Services'], ['/ai-agent', 'RizQara Agent'], ['/projects', 'Projects'], ['/case-studies', 'Case studies'], ['/estimate', 'Project estimator'], ['/blog', 'Journal'], ['/about', 'About'], ['/contact', 'Contact']];
    return `<!--home-main-start--><main class="sr-only" style="${hidden}"><h1>${escapeHTML(home.h1)}</h1><p>${escapeHTML(home.description)}</p><section><h2>Services</h2>${services}</section><section><h2>Client case studies</h2>${caseStudies}</section><section><h2>Our Global Impact</h2><ul>${numbers}</ul></section><section><h2>The RizQara Guarantee</h2><ul>${promises}</ul><p>After the free period, maintenance is paid. New features outside the agreed work cost extra, and the price is settled first. Refund terms are written in each agreement.</p></section><nav aria-label="Site navigation">${links.map(([href, label]) => `<a href="${href}">${label}</a>`).join(' · ')}</nav></main><!--home-main-end-->`;
};

const stripHome = html => html
    .replace(/<!--home-tags-start-->[\s\S]*?<!--home-tags-end-->/, '<title></title>')
    .replace(/<!--home-main-start-->[\s\S]*?<!--home-main-end-->/, '');
const injectHome = html => stripHome(html)
    .replace(/<title>[\s\S]*?<\/title>/, () => homeTags())
    .replace(/(<\/div>)(\s*<!--app-root-end-->)/, (_, close, end) => homeMain() + close + end);

module.exports = { homeTags, homeMain, stripHome, injectHome, schemaTag, organization, hidden };
