const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { checkOrigin } = require('./security');
const { renderPage } = require('./render');
const { Service } = require('./models/Schemas');
mongoose.set('bufferCommands', false);
function createApp() {
    const app = express();
    app.set('trust proxy', 1);
    app.disable('x-powered-by');
    app.use((req, res, next) => {
        res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin' }); next();
    });
    app.use(cors({ origin(origin, callback) {
        if (!origin) return callback(null, true);
        try {
            const url = new URL(origin);
            const host = url.hostname.toLowerCase();
            if (
                host === 'rizqara.tech' ||
                host.endsWith('.rizqara.tech') ||
                host.endsWith('.onrender.com') ||
                host === 'localhost' ||
                host === '127.0.0.1'
            ) {
                return callback(null, true);
            }
        } catch {}
        const permitted = new Set([
            'https://rizqara.tech',
            'https://www.rizqara.tech',
            'http://localhost:3000',
            'http://localhost:5001',
            ...(process.env.ALLOWED_ORIGINS || '').split(',').map(x => x.trim())
        ]);
        callback(null, permitted.has(origin));
    }, credentials: true }));
    app.use(express.json({ limit: '256kb' }));
    app.use(express.urlencoded({ extended: false, limit: '256kb' }));
    app.use('/api', (req, res, next) => ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? next() : checkOrigin(req, res, next));
    app.get(['/health', '/ping', '/api/health'], (req, res) => res.json({ alive: true }));
    app.get('/api/ready', (req, res) => res.status(mongoose.connection.readyState === 1 ? 200 : 503).json({ ready: mongoose.connection.readyState === 1 }));
    app.use('/api', require('./routes'));
    app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found' }));
    const distPath = path.join(__dirname, '../dist');
    app.get('/sitemap.xml', async (req, res, next) => {
        if (mongoose.connection.readyState !== 1) return res.status(503).set('Retry-After', '60').send('Sitemap temporarily unavailable');
        try { res.type('application/xml').set('Cache-Control','public, max-age=3600').send(await require('./sitemap').sitemap()); } catch (error) { next(error); }
    });
    // Retired pages: the self-ranked "Top 20" list and the admin sign-in write-up.
    const retired = { '/blog/top-software-companies-in-bangladesh': '/blog', '/case-studies/rizqara-admin-sign-in': '/case-studies', '/services/ai-sales-agent': '/ai-agent' };
    app.get(Object.keys(retired), (req, res) => res.redirect(301, retired[req.path]));
    app.get('/services/:slug', async (req, res, next) => {
        if (mongoose.connection.readyState !== 1) return next();
        const { slug } = req.params;
        try {
            if (await Service.exists({ slug })) return next();
            const moved = await Service.findOne({ $or: [{ previousSlugs: slug }, { id: slug }] }).select('slug').lean();
            if (moved?.slug) res.redirect(301, `/services/${encodeURIComponent(moved.slug)}`);
            else next();
        } catch (error) { next(error); }
    });
    app.use(express.static(distPath, { index: false }));
    app.use(async (req, res, next) => {
        if (!['GET', 'HEAD'].includes(req.method) || path.extname(req.path)) return res.status(404).send('Not found');
        try {
            const page = await renderPage(path.join(distPath, 'index.html'), req.path, mongoose.connection.readyState === 1);
            if (page.redirect) return res.redirect(301, page.redirect);
            // Articles that left the journal send their old links to it.
            if (page.status === 404 && req.path.startsWith('/blog/')) return res.redirect(301, '/blog');
            res.status(page.status).type('html').send(page.html);
        } catch (error) { next(error); }
    });
    app.use((err, req, res, next) => {
        if (res.headersSent) return next(err);
        console.error('Request failed:', err.name);
        const status = err.status || (err.code === 'LIMIT_FILE_SIZE' ? 413 : err.name === 'ValidationError' || err.name === 'MulterError' ? 400 : err.code === 11000 ? 409 : 500);
        res.status(status).json({ error: status === 413 ? 'File or request is too large' : status === 400 ? 'Invalid request data' : status === 409 ? 'This record already exists' : 'Unable to complete the request' });
    });
    return app;
}
async function start() {
    const requiredInProd = ['MONGODB_URI', 'ADMIN_EMAIL', 'ADMIN_PASSWORD_HASH', 'ALLOWED_ORIGINS'];
    const missing = requiredInProd.filter(key => !process.env[key]);
    if (missing.length > 0) {
        console.warn(`[CONFIG WARNING] Missing environment variable(s) on startup: ${missing.join(', ')}`);
        console.warn('Please configure these in your Render Environment dashboard for full production functionality.');
    }
    if (!process.env.ALLOWED_ORIGINS) process.env.ALLOWED_ORIGINS = 'https://rizqara.tech,https://www.rizqara.tech,http://localhost:3000';
    if (process.env.MONGODB_URI) {
        await mongoose.connect(process.env.MONGODB_URI, { maxPoolSize: 10, serverSelectionTimeoutMS: 5000 });
        try {
            const { syncDatabase } = require('./syncDatabase');
            await syncDatabase();
        } catch (syncErr) {
            console.error('Database sync error on startup:', syncErr.message);
        }
        try {
            const { seedStarterCourses } = require('./academy/starter-courses');
            await seedStarterCourses(require('./models/Schemas').Course);
        } catch (error) {
            console.error('Academy setup failed:', error.message);
        }
        try {
            const { publishDocumentedCaseStudy } = require('./publish-case-study');
            await publishDocumentedCaseStudy(require('./models/Schemas').CaseStudy);
        } catch (error) {
            console.error('Case study publication failed:', error.message);
        }
    } else console.warn('MONGODB_URI is missing. Database endpoints will return 503 until configured.');
    require('./notifications').startNotifications();
    require('./voice-agent').startCallSummaries();
    require('./instagram').startInstagramSync();
    void require('./instagram').shareShippedArticles().catch(error => console.error('Sharing a shipped article failed:', error.message));
    createApp().listen(Number(process.env.PORT) || 5001, () => console.log(`Server running on port ${Number(process.env.PORT) || 5001}`));
}
if (require.main === module) start().catch(err => { console.error(err.message); process.exitCode = 1; });
module.exports = { createApp };
