const mongoose = require('mongoose');

// One record per article, so an article is never posted twice to the same place.
const result = { status: { type: String, enum: ['sending', 'posted', 'failed'] }, postId: String, at: Date };
const Share = mongoose.model('SocialShare', new mongoose.Schema({
    _id: String,
    title: String,
    facebook: result,
    instagram: result,
}, { timestamps: true }));
const places = ['facebook', 'instagram'];
const siteUrl = 'https://www.rizqara.tech';
// Longer than any attempt can take, so an attempt cut off by a restart can be tried again.
const abandonedAfter = 10 * 60 * 1000;

function shareText(article) {
    if (article.share) return article.share.slice(0, 1900);
    const title = (article.title_bn || article.title).trim();
    const summary = (article.excerpt_bn || article.excerpt || '').trim();
    return `${title}\n\n${summary}`.slice(0, 1900);
}

// Instagram takes JPEG only, between 4:5 and 1.91:1.
function shareImage(image) {
    if (image.startsWith('/')) return siteUrl + image.replace(/\.svg$/, '.jpg');
    const url = new URL(image);
    if (url.hostname !== 'res.cloudinary.com') return url.href;
    return url.href.replace('/image/upload/', '/image/upload/ar_3:2,c_fill,w_1200,f_jpg/');
}

function postTo(place, article, meta) {
    const text = shareText(article);
    if (place === 'facebook') return meta.postToPage({ message: text, link: `${siteUrl}/blog/${article.slug}` });
    return meta.postToInstagram({
        image_url: shareImage(article.image),
        caption: `${text}\n\n${/[\u0980-\u09ff]/.test(text) ? 'বিস্তারিত পড়ুন: www.rizqara.tech/blog (লিংক প্রোফাইলে আছে)' : 'Read more: www.rizqara.tech/blog (link in our profile)'}\n\n#RizQaraTech`,
        alt_text: (article.title_bn || article.title).slice(0, 1000),
    });
}

async function shareArticle(article, meta) {
    await Share.updateOne({ _id: article.id }, { $set: { title: article.title } }, { upsert: true });
    await Promise.all(places.map(async place => {
        // Claiming the place first means two requests cannot both post.
        const claimed = await Share.updateOne({
            _id: article.id,
            $or: [
                { [`${place}.status`]: { $nin: ['sending', 'posted'] } },
                { [`${place}.status`]: 'sending', [`${place}.at`]: { $lt: new Date(Date.now() - abandonedAfter) } },
            ],
        }, { $set: { [place]: { status: 'sending', at: new Date() } } });
        if (!claimed.modifiedCount) return;
        let outcome;
        try {
            outcome = { status: 'posted', postId: await postTo(place, article, meta), at: new Date() };
        } catch (error) {
            console.error(`Sharing an article to ${place} failed:`, error.message);
            outcome = { status: 'failed', at: new Date() };
        }
        await Share.updateOne({ _id: article.id }, { $set: { [place]: outcome } });
    }));
}

const recentShares = () => Share.find().sort({ createdAt: -1 }).limit(10).lean();
const hasShare = id => Share.exists({ _id: id });

module.exports = { shareArticle, recentShares, hasShare, shareImage };
