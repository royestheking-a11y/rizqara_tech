const siteSeo = require('../shared/site-seo.json');
const serviceSeo = require('../shared/service-seo.json');
const { homeTags, homeMain, stripHome, schemaTag, organization, hidden } = require('./home-seo');
const internationalPages = require('../shared/international-pages.json');
const registration = require('../shared/company-registration.json');
const restaurant = require('../shared/restaurant-service.json');
const { loadPages, placePage } = require('./prerendered');
const mergedPages = require('../shared/merged-pages.json');
const fs = require('node:fs/promises');
const { Service, Project, Blog, CaseStudy, Video, Course, Job, GalleryItem } = require('./models/Schemas');
const selectedConcepts = require('../src/data/selected-concepts.json');
const caseStudies = require('../src/data/case-studies.json');
const catalog = require('../shared/service-catalog.json');
const clientStories = require('../src/data/client-stories.json').stories;
const serviceEntries = catalog.categories.flatMap(category => category.offerings.map(offering => ({
    id: 'svc-' + offering.key, slug: offering.key, title: offering.title, description: offering.summary,
    image: category.image, capabilities: offering.deliverables, process: catalog.process,
})));
const editorialFallback = { blog: require('../src/data/blogs.json'), videos: require('../src/data/videos.json') };
const bundled = { services: serviceEntries, projects: selectedConcepts, 'case-studies': caseStudies };
const courses = require('../shared/courses.json');
const { roster, findMember } = require('./team');
const SITE_URL = 'https://www.rizqara.tech';
const pages = {
    '/': [siteSeo.home.title, siteSeo.home.description],
    '/ai-agent': ['RizQara Agent: AI Sales Agent for Messenger, Instagram & WhatsApp | RizQara Tech', 'A hybrid AI sales agent for Bangladeshi brands. It answers in Bangla, finds products from photos, takes orders and screens fake COD orders. Join the waitlist.'],
    '/about': ['About RizQara Tech | Software Company in Bangladesh', 'RizQara Tech is a private limited software company in Bangladesh, founded in September 2024. Meet our team and see how we build software and AI products.'],
    '/contact': ['Contact RizQara Tech | Software Company in Dhaka, Bangladesh', 'Talk to RizQara Tech about a website, app, POS, AI agent or business software. Send a message, call or WhatsApp our team in Bangladesh.'],
    [restaurant.path]: [restaurant.title + ' | RizQara Tech', restaurant.description],
    '/services': ['Software Development Services in Bangladesh | RizQara Tech', 'AI agents, POS and inventory systems, websites, mobile apps, design and digital marketing. Explore every service from RizQara Tech.'],
    '/projects': ['Software Projects | RizQara Tech', 'See software, website and mobile app projects by RizQara Tech for shops, restaurants, schools and growing brands, with screens and what each one does.'],
    '/case-studies': ['Client Case Studies | RizQara Tech', 'How RizQara Tech helped businesses: e-commerce order automation, restaurant POS and inventory, school, coaching centre and office management systems.'],
    '/careers': ['Careers at RizQara Tech', 'Explore open roles and submit your application.'],
    '/updates': ['Instagram and Facebook Updates | RizQara Tech', 'See the latest Instagram and Facebook updates, project highlights, and news from RizQara Tech.'],
    '/blog': ['RizQara Journal | Software Costs, Business Guides and AI', 'What websites, POS, apps and ERP cost in Bangladesh, how to sell online, and how AI agents work. Practical guides from RizQara Tech in Bangla and English.'],
    '/videos': ['RizQara Tech Videos', 'Project showcases, technology videos and tutorials.'],
    '/academy/responsive-web-sample': ['Build a Responsive Card Grid | RizQara Tech Academy', 'A free Responsive Website Studio sample lesson on CSS Grid and testing layouts at three screen widths.'],
    '/academy': ['RizQara Tech Academy | AI, Coding, Marketing and Design Courses', 'Explore 16 courses in AI, web development, digital marketing, SEO and design, explained in Bangla and English, and join our WhatsApp group for free lessons.'],
    '/team': ['Our Team | RizQara Tech', 'Meet the people behind RizQara Tech and learn about their roles and areas of focus.'],
    '/events': ['Technology and AI Events in Bangladesh | RizQara Tech', 'Webinars, workshops and seminars on AI, software and digital business by RizQara Tech. See the dates and register online.'],
    '/offers': ['Offers on Websites, Software and Marketing | RizQara Tech', 'Current offers from RizQara Tech on websites, software, apps and digital marketing, with what you get and the last date.'],
    '/gallery': ['Gallery', 'Team activities and events at RizQara Tech.'],
    '/founder': ['Md Mizanur Rahman | Founder of RizQara Tech', 'Md Mizanur Rahman founded RizQara Tech in September 2024 and leads its AI agent work.'],
    '/why-choose-us': ['Why Choose RizQara Tech | Software Company in Bangladesh', 'One team for your logo, website, app, SEO and marketing. You approve the design before we code, and maintenance is free for one year after delivery.'],
    '/guarantee': ['The RizQara Guarantee | RizQara Tech', 'What RizQara Tech promises on every project, and what costs extra. All of it is written down before we start.'],
    '/vision-2030': ['Vision 2030', 'Explore the future vision of RizQara Tech.'],
    '/registered-company': ['Registered Software Company in Bangladesh | RizQara Tech', 'RizQara Tech is a private limited company registered in Bangladesh. See our BIN, office address, office hours and how we deliver software projects.'],
    '/estimate': ['Software & Website Cost Estimator for Bangladesh | RizQara Tech', 'Get a planning range for the cost and first release of a website, mobile app or business software project in Bangladesh. Free and takes a few minutes.'],
    '/build': ['Plan Your Project', 'Configure your project and contact our team for a quote.'],
    '/packages': ['Software Packages', 'Compare software development packages.'],
    '/privacy-policy': ['Privacy Policy', 'Read our privacy policy.'],
    '/terms-of-service': ['Terms of Service', 'Read our terms of service.'],
    '/admin': ['Administrator Sign In', 'Sign in to manage RizQara Tech.'],
};
const escapeHTML = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
const slug = title => title.toLowerCase().normalize('NFKC').trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'item';
const courseImage = course => `${SITE_URL}/images/academy/courses/${course.slug}.jpg`;
// Matches courseSeo in src/components/academy/courses.ts.
const courseSchema = course => ({
    '@context': 'https://schema.org', '@type': 'Course', name: course.title.en, alternateName: course.title.bn, description: course.summary.en,
    url: `${SITE_URL}/academy/courses/${course.slug}`, image: courseImage(course), educationalLevel: course.level, inLanguage: ['bn', 'en'],
    teaches: course.lessons.map(([en]) => en), provider: { '@type': 'Organization', name: 'RizQara Tech', url: SITE_URL },
});
const courseMain = course => `<img src="${courseImage(course)}" alt="${escapeHTML(course.title.en)} illustration" width="1200" height="675"><section><h2>What you will learn</h2><ol>${course.lessons.map(([en]) => `<li>${escapeHTML(en)}</li>`).join('')}</ol><h2>Who it is for</h2><p>${escapeHTML(course.who.en)}</p><h2>What you will make</h2><p>${escapeHTML(course.project.en)}</p><h2>Tools you will use</h2><p>${escapeHTML(course.tools.join(', '))}</p></section><section lang="bn"><h2>${escapeHTML(course.title.bn)}</h2><p>${escapeHTML(course.summary.bn)}</p><ol>${course.lessons.map(([, bn]) => `<li>${escapeHTML(bn)}</li>`).join('')}</ol><p>${escapeHTML(course.who.bn)}</p><p>${escapeHTML(course.project.bn)}</p></section>`;
const courseList = (title, list) => `<section><h2>${title}</h2><ul>${list.map(course => `<li><a href="/academy/courses/${course.slug}">${escapeHTML(course.title.en)} (${escapeHTML(course.title.bn)})</a><p>${escapeHTML(course.summary.en)}</p></li>`).join('')}</ul></section>`;
// Search results show one line of about 160 characters, so long texts end at a sentence or a word.
// src/components/SEO.tsx does the same in the browser.
const metaDescription = value => {
    value = String(value || '');
    const text = value.replace(/\s+/g, ' ').trim();
    if (text.length <= 160) return text;
    const sentence = text.slice(0, 160).match(/^.{70,}[.!?।](?=\s)/);
    return sentence ? sentence[0] : text.slice(0, 157).replace(/\s+\S*$/, '').replace(/[,;:\s–—-]+$/, '') + '…';
};
// Says what kind of work it is when the name does not. src/App.tsx does the same in the browser.
const projectTitle = ({ title, category }) =>
    category && category !== 'Other' && title.length + category.length < 40 && !title.toLowerCase().includes(category.toLowerCase()) ? `${title} | ${category} Project` : title;
const metaTitle = value => value.replace(/\s+/g, ' ').trim().replace(/\s*[-–|]\s*rizqara tech\s*(?=\|)/i, ' ');

async function renderPage(file, pathname, ready) {
    if (pathname.length > 1) pathname = pathname.replace(/\/$/, '');
    let detail = null;
    const regionalPage = internationalPages.find(item => item.path === pathname);
    let page = regionalPage ? [regionalPage.title + ' | RizQara Tech', regionalPage.description] : pages[pathname], status = 200, canonicalPath = pathname, image = `${SITE_URL}/images/brand/share-card.png`;
    const member = await findMember(pathname.slice(1), ready);
    if (member && !page) {
        page = [member.name + ' — ' + member.role + ' | RizQara Tech', member.bio];
        if (member.image) image = new URL(member.image, SITE_URL).href;
    }
    if (pathname === '/founder') {
        const founder = await findMember(roster.find(item => item.story === '/founder')?.slug, ready);
        if (founder?.image) image = new URL(founder.image, SITE_URL).href;
    }
    if (pathname === restaurant.path) image = restaurant.cover;
    if (pathname === '/estimate') image = SITE_URL + '/images/projects/selected/pocketstock.webp';
    if (pathname === '/academy/responsive-web-sample') image = SITE_URL + '/images/academy/responsive-web-sample.jpg';

    const courseMatch = pathname.match(/^\/academy\/courses\/([^/]+)$/);
    const catalogCourse = courseMatch && courses.find(course => course.slug === courseMatch[1]);
    if (pathname === '/academy') image = SITE_URL + '/images/academy/courses/ai-agent-course.jpg';
    if (catalogCourse) {
        page = [`${catalogCourse.title.en} in Bangladesh (${catalogCourse.title.bn}) | RizQara Tech Academy`, catalogCourse.summary.en];
        image = courseImage(catalogCourse);
    } else if (ready && courseMatch) {
        let courseId;
        try { courseId = decodeURIComponent(courseMatch[1]); } catch { /* Invalid course ID. */ }
        const course = courseId && await Course.findOne({ id: courseId, published: true }).select('title description').lean();
        if (course) {
            page = [course.title + ' | RizQara Tech Academy', course.description];
            canonicalPath = '/academy/courses/' + encodeURIComponent(courseId);
        }
    }

    const offers = ready && /^\/offers(\/|$)/.test(pathname) ? await require('./offers').liveOffers() : [];
    if (pathname.startsWith('/offers/')) {
        // A finished offer's link still opens the offers page.
        let wanted = pathname.slice(8);
        try { wanted = decodeURIComponent(wanted); } catch { /* No offer has such an address. */ }
        const offer = offers.find(item => item.slug === wanted || item.id === wanted);
        page = offer ? [`${offer.title}: ${offer.badge} | RizQara Tech`, offer.description] : pages['/offers'];
        canonicalPath = offer ? '/offers/' + encodeURIComponent(offer.slug) : '/offers';
        if (offer?.image) image = new URL(offer.image, SITE_URL).href;
    }

    const events = ready && /^\/events(\/|$)/.test(pathname) ? await require('./events').publicEvents() : [];
    const eventPath = pathname.match(/^\/events\/([^/]+)(\/register)?$/);
    const event = eventPath && events.find(item => item.slug === eventPath[1] || item.id === eventPath[1]);
    if (event) {
        page = [`${eventPath[2] ? 'Register: ' : ''}${event.title} | RizQara Tech`, event.description];
        canonicalPath = '/events/' + encodeURIComponent(event.slug);
        if (event.image) image = new URL(event.image.replace(/^(\/images\/events\/.*)\.svg$/, '$1.jpg'), SITE_URL).href;
    }

    if (!page) {
        const [, collection, encoded] = pathname.split('/');
        const model = { services: Service, projects: Project, blog: Blog, 'case-studies': CaseStudy, videos: Video }[collection];
        if (model && encoded) {
            let candidate = encoded;
            try { candidate = decodeURIComponent(encoded); } catch { /* Invalid URL encoding cannot match a content slug. */ }
            // Existing title links are accepted alongside persisted slugs and IDs.
            const defaults = collection === 'projects' ? [...require('../src/data/project-concepts.json'), ...selectedConcepts] : (bundled[collection] || []);
            const recordsById = new Map(defaults.map(item => [item.id, item]));
            if (ready) {
                const saved = await model.find().select('id title description excerpt content date image slug previousSlugs details capabilities process archived').limit(1000).lean();
                for (const item of saved) recordsById.set(item.id, item);
            }
            const records = recordsById.size ? [...recordsById.values()].filter(item => !item.archived) : (editorialFallback[collection] || []);
            const item = records.find(record => [record.id, record.slug, `${slug(record.title)}-${record.id}`, `${slug(record.title)}-${record.id.slice(0, 8)}-${record.id}`, `${slug(record.title)}-${record.id.slice(0, 8)}`, slug(record.title), record.title.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]/g, ''), ...(record.previousSlugs || [])].includes(candidate));
            if (item && mergedPages[collection]?.[item.id]) return { status: 301, redirect: mergedPages[collection][item.id] };
            if (item) { detail = item; const seo = collection === 'services' && serviceSeo[item.slug]; page = [`${seo ? seo.title : collection === 'projects' ? projectTitle(item) : item.title}${{ videos: ' | Watch Video', 'case-studies': ' | Case Study' }[collection] || ''} | RizQara Tech`, seo ? seo.description : (item.description || item.excerpt || item.title)]; canonicalPath = `/${collection}/${item.slug || `${slug(item.title)}-${item.id.slice(0, 8)}`}`; if (item.image?.startsWith('https://')) image = item.image; else if (item.image?.startsWith('/images/') && !item.image.startsWith('//')) image = `${SITE_URL}${item.image.replace(/^(\/images\/journal\/.+)\.svg$/, '$1.jpg')}`; }
        }
    }
    if (!page && pathname.startsWith('/feature/')) page = ['Project feature', 'Learn about the selected project capability.'];
    if (!page) { status = ready ? 404 : 503; page = [status === 404 ? 'Page not found' : 'Content temporarily unavailable', 'Please try again or return to the homepage.']; }
    const title = metaTitle(page[0]);
    const description = page[1];
    const canonical = `${SITE_URL}${canonicalPath}`;
    const tags = `<title>${escapeHTML(title)}</title>\n<meta data-rh="true" name="description" content="${escapeHTML(metaDescription(description))}">\n<link data-rh="true" rel="canonical" href="${escapeHTML(canonical)}">\n<meta data-rh="true" property="og:title" content="${escapeHTML(title)}">\n<meta data-rh="true" property="og:description" content="${escapeHTML(metaDescription(description))}">\n<meta data-rh="true" property="og:url" content="${escapeHTML(canonical)}">\n<meta data-rh="true" property="og:image" content="${escapeHTML(image)}">\n<meta data-rh="true" name="twitter:card" content="summary_large_image">\n${pathname === '/admin' || status !== 200 ? '<meta data-rh="true" name="robots" content="noindex">' : ''}`;
    // The built page already carries the homepage's search content (Vercel serves it directly for "/").
    const build = await loadPages(file);
    let html = stripHome(build?.shell || await fs.readFile(file, 'utf8'));
    if (pathname === '/' && build?.pages['/']) return { html: placePage(html.replace(/<title>[\s\S]*?<\/title>/, homeTags()), '/', build.pages['/']), status };
    if (pathname === '/') return { html: html.replace(/<title>[\s\S]*?<\/title>/, homeTags()).replace(/(<\/div>)(\s*<!--app-root-end-->)/, (_, close, end) => homeMain() + close + end), status };
    const heading = detail?.title || catalogCourse?.title.en || title.split(' | ')[0];
    if (regionalPage) {
        const alternatives = regionalPage.locale.endsWith('-AE') ? internationalPages.filter(item => item.locale.endsWith('-AE')) : [];
        const links = alternatives.map(item => `<link data-rh="true" rel="alternate" hreflang="${item.locale}" href="${SITE_URL}${item.path}">`).join('\n');
        html = html.replace('</head>', () => links + '</head>');
    }
    html = html.replace(/<title>[\s\S]*?<\/title>/, tags);
    const navigation = Object.entries(pages).filter(([url]) => !['/admin','/build','/packages'].includes(url)).map(([url, info]) => `<a href="${url}">${escapeHTML(info[0])}</a>`).join(' · ');
    const storiesContent = pathname === '/case-studies' ? `<section><h2>Client case studies</h2>${clientStories.map(story => `<article><h3>${escapeHTML(story.title.en)}</h3><p>${escapeHTML(story.problem.en)}</p><p>${escapeHTML(story.built.en)}</p>${story.result ? `<p>${escapeHTML(story.result.en)}</p>` : ''}</article>`).join('')}</section>` : '';
    const serviceContent = pathname === '/services' ? `<section><h2>Software, mobile applications and digital services</h2>${catalog.categories.map(category => `<article><h3><a href="/services#${category.id}">${escapeHTML(category.title || category.name)}</a></h3><p>${escapeHTML(category.description || category.summary || '')}</p></article>`).join('')}</section>` : '';
    const restaurantContent = pathname === restaurant.path
        ? `<section><h2>What your restaurant website can include</h2>${restaurant.deliverables.map(item => `<h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.text)}</p>`).join('')}<a href="#restaurant-scorecard">Free restaurant website scorecard</a> · <a href="${escapeHTML(restaurant.casePath)}">Hot Plate Restaurant case study</a> · <a href="${escapeHTML(restaurant.quotePath)}">Get a quote for your restaurant website</a></section><section id="restaurant-scorecard"><h2>Restaurant website scorecard</h2><p>Check whether guests can find and read the menu, see opening hours and directions, request a table, and understand the booking status. Ask staff to answer a test request.</p></section>`
        : pathname === restaurant.casePath || detail?.id === 'st2usv9cb'
            ? `<section><h2>Hot Plate restaurant reservation walkthrough</h2><p>See how guests browse the menu and request a table.</p><a href="/media/hot-plate-reservation-walkthrough.mp4">Watch the 45-second video</a> · <a href="${restaurant.path}#restaurant-scorecard">Run the free six-point check</a></section>`
            : '';
    const detailContent = detail ? `${detail.details ? `<section><h2>About this service or project</h2><p>${escapeHTML(detail.details)}</p></section>` : ''}${['capabilities','process'].map(key => Array.isArray(detail[key]) && detail[key].length ? `<section><h2>${key === 'capabilities' ? 'Capabilities' : 'Our process'}</h2><ul>${detail[key].map(value=>`<li>${escapeHTML(value)}</li>`).join('')}</ul></section>` : '').join('')}` : '';
    const isArticle = pathname.startsWith('/blog/') && detail?.content;
    const articleBody = isArticle ? detail.content.split(/\r?\n/).filter(line => line.trim()).map(line => {
        if (line.startsWith('## ')) return `<h2>${escapeHTML(line.slice(3))}</h2>`;
        const paragraph = escapeHTML(line).replace(/\[([^\]\n]+)\]\((\/[a-z0-9][a-z0-9/#-]*|https:\/\/[^\s)]+)\)/gi, '<a href="$2">$1</a>');
        return `<p>${paragraph}</p>`;
    }).join('') : '';
    if (isArticle) {
        const articleSchema = {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: heading,
            description,
            image,
            mainEntityOfPage: canonical,
            author: { '@type': 'Organization', name: 'RizQara Tech', url: SITE_URL + '/about' },
            ...(/^\d{4}-\d{2}-\d{2}$/.test(detail.date) ? { datePublished: detail.date } : {}),
        };
        html = html.replace('</head>', () => `<meta data-rh="true" property="og:type" content="article"><script data-rh="true" type="application/ld+json">${JSON.stringify(articleSchema).replace(/</g, '\\u003c')}</script></head>`);
    }
    if (['/registered-company', '/about', '/contact'].includes(pathname)) html = html.replace('</head>', () => schemaTag(organization) + '</head>');
    const isService = pathname.startsWith('/services/') && detail;
    const faq = isService ? serviceSeo[detail.slug]?.faq || [] : [];
    const faqContent = faq.length ? `<section><h2>Common questions</h2>${faq.map(item => `<h3>${escapeHTML(item.q.en)}</h3><p>${escapeHTML(item.a.en)}</p>`).join('')}</section>` : '';
    const offerContent = offers.map(offer => `<section><h2>${escapeHTML(offer.title)}</h2><p>${escapeHTML(offer.badge)}. ${escapeHTML(offer.description)}</p>${offer.includes ? `<ul>${offer.includes.split('\n').filter(line => line.trim()).map(line => `<li>${escapeHTML(line)}</li>`).join('')}</ul>` : ''}<p>Last date: ${escapeHTML(offer.endsOn)}</p></section>`).join('');
    const eventContent = (event ? [event] : events).map(item => `<section><h2><a href="/events/${escapeHTML(item.slug)}">${escapeHTML(item.title)}</a></h2><p>${escapeHTML(item.type)}${item.startsOn ? `, ${escapeHTML(item.startsOn)}` : ''}${item.over ? ' (finished)' : ''}. ${escapeHTML(item.description)}</p>${event ? (item.details || '').split(/\n\s*\n/).filter(Boolean).map(part => `<p>${escapeHTML(part)}</p>`).join('') + `<ul>${(item.topics || '').split('\n').filter(line => line.trim()).map(line => `<li>${escapeHTML(line)}</li>`).join('')}</ul>` : ''}</section>`).join('');
    const eventData = event && !eventPath[2] && require('./events').eventSchema(event, SITE_URL);
    if (eventData) html = html.replace('</head>', () => schemaTag(eventData) + '</head>');
    const agent = pathname === '/ai-agent' && serviceEntries.find(item => item.slug === 'ai-sales-agent');
    const agentContent = agent ? `<section><h2>What RizQara Agent does</h2><ul>${agent.capabilities.map(value => `<li>${escapeHTML(value)}</li>`).join('')}</ul></section>` : '';
    if (isService) html = html.replace('</head>', () => schemaTag({ '@context': 'https://schema.org', '@type': 'Service', name: heading, description, url: canonical, areaServed: 'BD', provider: { '@id': organization['@id'], '@type': 'Organization', name: organization.name, url: organization.url } }) + '</head>');
    const academyContent = catalogCourse ? courseMain(catalogCourse) + courseList('More courses', courses.filter(course => course !== catalogCourse && course.group === catalogCourse.group))
        : pathname === '/academy' ? courseList('Courses', courses) : '';
    if (catalogCourse) html = html.replace('</head>', () => schemaTag(courseSchema(catalogCourse)) + '</head>');
    let directory = '';
    const listModel = {'/services':Service,'/projects':Project,'/blog':Blog,'/case-studies':CaseStudy,'/videos':Video,'/gallery':GalleryItem,'/careers':Job}[pathname];
    if (listModel) {
        const collection = pathname.slice(1);
        const entriesById = new Map((bundled[collection] || []).map(item => [item.id, item]));
        if (ready) {
            const records = await listModel.find().select('id title slug description excerpt archived').limit(1000).lean();
            for (const item of records) entriesById.set(item.id, item);
        }
        const entries = entriesById.size ? [...entriesById.values()].filter(item => !item.archived && !mergedPages[collection]?.[item.id]) : (editorialFallback[collection] || []);
        const linked = !['gallery', 'careers'].includes(collection); // these entries have no page of their own
        directory = `<section><h2>Explore ${escapeHTML(pathname.slice(1))}</h2><ul>${entries.map(item=>`<li>${linked ? `<a href="${pathname}/${escapeHTML(item.slug || `${slug(item.title)}-${item.id.slice(0,8)}`)}">${escapeHTML(item.title)}</a>` : escapeHTML(item.title)}<p>${escapeHTML(item.description || item.excerpt || '')}</p></li>`).join('')}</ul></section>`;
    }
    const regionalContent = regionalPage
        ? `<section lang="${regionalPage.locale}" dir="${regionalPage.locale === 'ar-AE' ? 'rtl' : 'ltr'}"><h2>${escapeHTML(regionalPage.planningTitle)}</h2><ol>${regionalPage.planning.map(step => `<li>${escapeHTML(step)}</li>`).join('')}</ol><a href="/contact">${escapeHTML(regionalPage.contact)}</a> · <a href="/case-studies">${escapeHTML(regionalPage.work)}</a></section>`
        : pathname === '/registered-company'
            ? `<section><h2>Registration details</h2><p>RizQara Tech is a private limited company registered in Bangladesh.</p><ul><li>Company type: ${escapeHTML(registration.type.en)}</li><li>Founder: Md Mizanur Rahman</li><li>Founded: 12 September 2024</li><li>BIN (VAT registration number): ${escapeHTML(registration.bin)}</li><li>BIN issue date: ${escapeHTML(registration.issued.en)}</li><li>BIN effective date: ${escapeHTML(registration.effective.en)}</li><li>e-TIN: ${escapeHTML(registration.etin)}</li><li>Dhaka office: House 34, Nikunja 2, Dhaka, Bangladesh</li><li>Office hours: Sunday to Thursday, 10 am to 5 pm</li></ul></section><section><h2>Regional project guides</h2><ul>${internationalPages.map(item => `<li><a href="${item.path}" lang="${item.locale}">${escapeHTML(item.title)}</a></li>`).join('')}</ul></section>`
            : '';

    const fallback = `<main class="sr-only" style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0"><h1>${escapeHTML(heading)}</h1><p>${escapeHTML(description)}</p>${offerContent}${eventContent}${academyContent}${agentContent}${storiesContent}${serviceContent}${restaurantContent}${detailContent}${faqContent}${articleBody}${directory}${regionalContent}<nav aria-label="Site navigation">${navigation}</nav></main>`;
    if (build?.pages[pathname]) {
        // Entries kept in the database are listed after the page, for search engines.
        return { html: placePage(html, pathname, build.pages[pathname], directory && `<div class="sr-only" style="${hidden}">${directory}</div>`), status };
    }
    const adminBoot = `<div style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#0e0407;color:#fff;font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;-webkit-font-smoothing:antialiased">
        <div style="width:58px;height:58px;border-radius:18px;background:linear-gradient(135deg,#500000,#7e1735);display:flex;align-items:center;justify-content:center;box-shadow:0 14px 34px rgba(80,0,0,0.55);margin-bottom:20px;border:1px solid rgba(255,255,255,0.12)">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fce4ec" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        </div>
        <div style="font-size:10px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;color:#d2869d;margin-bottom:6px">RizQara Tech</div>
        <div style="font-size:16px;font-weight:600;color:#fdf2f6;letter-spacing:-0.02em;margin-bottom:24px">Administrator Console</div>
        <div style="width:130px;height:3px;background:rgba(255,255,255,0.08);border-radius:99px;overflow:hidden;position:relative">
            <div style="position:absolute;top:0;left:0;height:100%;width:45%;background:linear-gradient(90deg,#500000,#e89bb1);border-radius:99px;animation:rq-admin-boot 1.1s cubic-bezier(0.4,0,0.2,1) infinite alternate"></div>
        </div>
        <style>@keyframes rq-admin-boot{0%{transform:translateX(-60%)}100%{transform:translateX(180%)}}</style>
    </div>`;
    html = html.replace(
        /<!--app-root-start--><div id="root">([\s\S]*?)<\/div>\s*<!--app-root-end-->/,
        (_, loader) => `<div id="root">${pathname === '/admin' ? adminBoot : loader + fallback}</div>`
    );

    return { html, status };
}
module.exports = { renderPage };
