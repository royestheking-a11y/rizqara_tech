const path = require('node:path');
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const { Service, Project, Carousel, CaseStudy, GalleryItem, Review, Blog, Video } = require('./models/Schemas');

const catalogPath = path.join(__dirname, '../shared/service-catalog.json');
const conceptsPath = path.join(__dirname, '../src/data/project-concepts.json');
const carouselPath = path.join(__dirname, '../src/data/carousel.json');
const caseStudiesPath = path.join(__dirname, '../src/data/case-studies.json');
const reviewsPath = path.join(__dirname, '../src/data/reviews.json');
const blogsPath = path.join(__dirname, '../src/data/blogs.json');
const videosPath = path.join(__dirname, '../src/data/videos.json');

const legacyServiceMap = {
  'Website Development': 'custom-website-development',
  'Web App Development': 'web-applications',
  'UI/UX Design': 'uiux-research-design',
  'App Development': 'cross-platform-applications',
  'SEO & Marketing': 'digital-marketing',
  'AI Chatbot': 'ai-agents-chatbots',
  'Automation': 'business-workflow-automation',
  'Analytics': 'business-intelligence-dashboards',
  'API Platform': 'api-integrations-webhooks',
  'Brand Identity': 'logo-visual-identity'
};

const slugify = title =>
  title.toLowerCase().normalize('NFKC').trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'item';

// Adds each bundled record once, ever. The server syncs on every start, so without this memory
// anything an admin deleted would come back with the next deploy or restart.
async function seedOnce(Model, items, fresh) {
  const memory = Model.db.collection('startup_seed');
  const saved = await memory.findOne({ _id: Model.modelName });
  // A database that was in use before this memory existed already received every record below.
  const known = new Set(saved ? saved.ids : fresh ? [] : items.map(item => item.id));
  let added = 0;
  for (const item of items) {
    if (known.has(item.id) || await Model.exists({ id: item.id })) continue;
    await Model.create(item);
    added++;
  }
  await memory.updateOne({ _id: Model.modelName }, { $addToSet: { ids: { $each: items.map(item => item.id) } } }, { upsert: true });
  return added;
}

async function syncDatabase() {
  const summary = {};
  const fresh = !await Service.exists({});

  // 1. SYNC SERVICES
  if (fs.existsSync(catalogPath)) {
    const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
    const records = await Service.find().lean();
    let serviceChanges = 0;
    const matched = new Set();

    for (const category of catalog.categories) {
      for (const offering of category.offerings) {
        const existing = records.find(
          s => s.catalogKey === offering.key || legacyServiceMap[s.title] === offering.key || s.title.toLowerCase() === offering.title.toLowerCase()
        );
        if (existing) matched.add(existing.id);

        const data = {
          title: offering.title,
          title_bn: offering.title_bn,
          description: offering.summary,
          description_bn: offering.summary_bn,
          details: `${offering.summary} ${category.description}`,
          details_bn: `${offering.summary_bn} ${category.description_bn}`,
          icon: category.icon,
          capabilities: offering.deliverables,
          capabilities_bn: offering.deliverables,
          process: catalog.process,
          process_bn: catalog.process_bn,
          categoryId: category.id,
          catalogKey: offering.key,
          displayOrder: category.order * 100 + offering.order,
          image: category.image,
          imageAlt: category.imageAlt,
        };

        const revision = createHash('sha256').update(JSON.stringify(data)).digest('hex');
        if (existing?.catalogRevision === revision && existing?.categoryId === category.id) continue;

        serviceChanges++;
        if (existing) {
          const oldSlug = slugify(existing.title);
          await Service.updateOne(
            { _id: existing._id },
            {
              $set: {
                ...data,
                ...(existing.image && existing.image !== category.image.split('?')[0] && existing.image !== category.image
                  ? { image: existing.image, imageAlt: existing.imageAlt }
                  : {}),
                catalogRevision: revision,
                slug: existing.slug || `${oldSlug}-${existing.id.slice(0, 8)}`,
                previousSlugs: [...new Set([...(existing.previousSlugs || []), oldSlug, `${oldSlug}-${existing.id}`])]
              }
            }
          );
        } else {
          await Service.create({
            id: `svc-${offering.key}`,
            slug: offering.key,
            ...data,
            gallery: [],
            catalogRevision: revision
          });
        }
      }
    }

    // Preserve and ensure categoryId on specialist records
    for (const record of records.filter(s => !matched.has(s.id) && !s.catalogKey)) {
      const category = catalog.categories.find(
        c => c.id === (['AI Strategy', 'Generative AI', 'MLOps'].includes(record.title) ? 'ai-automation' : 'enterprise-custom-solutions')
      );
      if (record.categoryId !== category.id || !record.image) {
        serviceChanges++;
        await Service.updateOne(
          { _id: record._id },
          { $set: { categoryId: category.id, image: record.image || category.image, imageAlt: category.imageAlt } }
        );
      }
    }
    summary.services = { total: (await Service.countDocuments()), syncedChanges: serviceChanges };
  }

  // 2. SYNC PROJECT CONCEPTS
  if (fs.existsSync(conceptsPath)) {
    const concepts = JSON.parse(fs.readFileSync(conceptsPath, 'utf8'));
    let projectChanges = 0;
    for (const concept of concepts) {
      const existing = await Project.findOne({ id: concept.id }).lean();
      if (!existing) {
        await Project.create({
          id: concept.id,
          slug: concept.slug || slugify(concept.title),
          title: concept.title,
          category: concept.category,
          status: concept.status || 'Concept',
          image: concept.image,
          description: concept.description,
          tech: concept.tech || [],
          features: concept.features || [],
          gallery: concept.gallery || []
        });
        projectChanges++;
      }
    }
    summary.projects = { total: (await Project.countDocuments()), newlySeeded: projectChanges };
  }

  // 3. SYNC CAROUSEL SLIDES
  if (fs.existsSync(carouselPath)) {
    const slides = JSON.parse(fs.readFileSync(carouselPath, 'utf8'));
    let carouselChanges = await seedOnce(Carousel, slides.map(({ previousImage, previousTitle, ...slide }) => slide).reverse(), fresh); // The site lists the newest first.
    for (const { previousImage, previousTitle, ...slide } of slides) {
      // Only a slide nobody edited in the admin is moved on to the new default.
      const updated = await Carousel.updateOne({ id: slide.id, image: previousImage, title: previousTitle }, { $set: slide, $inc: { __v: 1 } });
      carouselChanges += updated.modifiedCount;
    }
    summary.carousel = { total: (await Carousel.countDocuments()), updated: carouselChanges };
  }

  // 4. SYNC CASE STUDIES
  if (fs.existsSync(caseStudiesPath)) {
    const caseStudies = JSON.parse(fs.readFileSync(caseStudiesPath, 'utf8'));
    let caseChanges = await seedOnce(CaseStudy, caseStudies, fresh);
    for (const study of caseStudies) {
      const existing = await CaseStudy.findOne({ id: study.id }).lean();
      if (existing && existing.slug !== study.slug) {
        await CaseStudy.updateOne({ id: study.id }, { $set: { slug: study.slug } });
        caseChanges++;
      }
    }
    summary.caseStudies = { total: (await CaseStudy.countDocuments()), updated: caseChanges };
  }

  // 5. SYNC GALLERY ITEMS
  const galleryPosters = [
    { id: 'poster-start-small', title: 'Start small. Start today.', title_bn: 'ছোট করে শুরু করুন। আজই শুরু করুন।', image: '/images/gallery/start-small.svg', description: 'A small step taken today is worth more than a big plan for later.', description_bn: 'পরের জন্য রাখা বড় পরিকল্পনার চেয়ে আজকের ছোট একটি পদক্ষেপ অনেক দামি।' },
    { id: 'poster-learn-every-day', title: 'Learn something new every day.', title_bn: 'প্রতিদিন নতুন কিছু শিখুন।', image: '/images/gallery/learn-every-day.svg', description: 'A little learning each day takes you further than you expect.', description_bn: 'প্রতিদিন একটু শেখা আপনাকে ভাবনার চেয়েও দূরে নিয়ে যায়।' },
    { id: 'poster-better-together', title: 'Big ideas grow in good teams.', title_bn: 'ভালো টিমেই বড় ভাবনা বেড়ে ওঠে।', image: '/images/gallery/better-together.svg', description: 'Share the idea, listen to each other, and build it together.', description_bn: 'ভাবনা ভাগ করুন, একে অন্যের কথা শুনুন, একসঙ্গে গড়ে তুলুন।' },
    { id: 'poster-keep-going', title: 'Keep going. The view is worth it.', title_bn: 'থামবেন না। চূড়ার দৃশ্যটা সুন্দর।', image: '/images/gallery/keep-going.svg', description: 'The hard part of the climb is often just before the top.', description_bn: 'চূড়ায় পৌঁছানোর ঠিক আগের পথটাই প্রায়ই সবচেয়ে কঠিন।' },
  ].map(poster => ({ ...poster, date: '2026-12-25', category: 'Motivation', category_bn: 'মোটিভেশন' }));
  // These posters are newer than the memory, so a database without one has never had them.
  const galleryChanges = await seedOnce(GalleryItem, galleryPosters, true);
  summary.galleryItems = { total: (await GalleryItem.countDocuments()), updated: galleryChanges };

  // 6. SYNC REVIEWS
  if (fs.existsSync(reviewsPath)) {
    const reviews = JSON.parse(fs.readFileSync(reviewsPath, 'utf8'));
    const reviewChanges = await seedOnce(Review, reviews, fresh);
    summary.reviews = { total: await Review.countDocuments(), seeded: reviewChanges };
  }

  // 7. SYNC BLOGS
  if (fs.existsSync(blogsPath)) {
    const blogs = JSON.parse(fs.readFileSync(blogsPath, 'utf8'));
    const previousJournalCovers = {
      'rizqara-academy-free-courses': '/images/academy/responsive-web-sample.jpg',
      'rizqara-remote-delivery': '/images/brand/rizqara-official.png',
      'rizqara-software-project-estimator-guide': '/images/projects/selected/pocketstock.webp',
    };
    const blogChanges = await seedOnce(Blog, blogs, fresh);
    for (const blog of blogs) {
      if (blog.id === `editorial-${blog.slug}` && blog.image === `/images/journal/${blog.slug}.webp`) {
        // Match only the previous bundled cover so editor-selected images are preserved.
        const previous = previousJournalCovers[blog.slug] || `/images/blog/${blog.slug}.webp`;
        await Blog.updateOne({ id: blog.id, image: previous }, { $set: { image: blog.image }, $inc: { __v: 1 } });
      }
    }
    summary.blogs = { total: await Blog.countDocuments(), seeded: blogChanges };
  }

  // 8. SYNC VIDEOS
  if (fs.existsSync(videosPath)) {
    const videos = JSON.parse(fs.readFileSync(videosPath, 'utf8'));
    const videoChanges = await seedOnce(Video, videos, fresh);
    summary.videos = { total: await Video.countDocuments(), seeded: videoChanges };
  }

  return summary;
}

module.exports = { syncDatabase };
