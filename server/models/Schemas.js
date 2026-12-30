const mongoose = require('mongoose');
const { isStarterResource } = require('../academy/starter-courses');

const ServiceSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    title_bn: String,
    description: { type: String, required: true },
    description_bn: String,
    icon: { type: String, required: true },
    details: { type: String, required: true },
    details_bn: String,
    capabilities: [String],
    capabilities_bn: [String],
    process: [String],
    process_bn: [String],
    image: String,
    gallery: [String],
    categoryId: String,
    catalogKey: { type: String, unique: true, sparse: true },
    catalogRevision: String,
    displayOrder: Number,
    imageAlt: String
}, { timestamps: true });

const ProjectSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    title_bn: String,
    category: { type: String, required: true },
    category_bn: String,
    image: { type: String, required: true },
    status: { type: String, enum: ['Live', 'Ongoing', 'Completed', 'Concept'], required: true },
    archived: { type: Boolean, default: false },
    description: { type: String, required: true },
    description_bn: String,
    features: [String],
    features_bn: [String],
    tech: [String],
    gallery: [String],
    link: String
}, { timestamps: true });

const ReviewSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    name_bn: String,
    role: { type: String, required: true },
    role_bn: String,
    company: { type: String, required: true },
    company_bn: String,
    content: { type: String, required: true },
    content_bn: String,
    rating: { type: Number, min: 1, max: 5 },
    image: { type: String, match: /^https:\/\//i },
    companyUrl: { type: String, match: /^https?:\/\//i },
    sourceUrl: { type: String, match: /^https?:\/\//i },
    // Only reviews the client has approved for publication are shown publicly.
    published: { type: Boolean, default: false }
}, { timestamps: true });

const BlogSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    title_bn: String,
    excerpt: { type: String, required: true },
    excerpt_bn: String,
    content: { type: String, required: true },
    content_bn: String,
    date: { type: String, required: true },
    image: { type: String, required: true },
    category: { type: String, required: true },
    category_bn: String
}, { timestamps: true });

const JobSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    title_bn: String,
    type: { type: String, enum: ['Full-time', 'Contract', 'Part-time'], required: true },
    location: { type: String, required: true },
    location_bn: String,
    salary: { type: String, required: true },
    salary_bn: String,
    type_bn: String,
    description: { type: String, required: true },
    description_bn: String
}, { timestamps: true });

const VideoSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    title_bn: String,
    thumbnail: { type: String, required: true },
    description: String,
    description_bn: String,
    url: { type: String, required: true },
    category: { type: String, required: true },
    category_bn: String,
    comments: [{
        id: String,
        user: String,
        text: String,
        date: String
    }]
}, { timestamps: true });

const CarouselSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    title_bn: String,
    subtitle: { type: String, required: true },
    subtitle_bn: String,
    image: { type: String, required: true },
    cta: { type: String, required: true },
    cta_bn: String
}, { timestamps: true });

const BuildOptionSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    category: { type: String, enum: ['type', 'feature', 'time', 'project'], required: true },
    label: { type: String, required: true },
    label_bn: String,
    value: { type: Number, required: true }
}, { timestamps: true });

const MessageSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    type: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, required: true, maxlength: 300, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    visitor: String, // Links to PageView, only when the visitor allowed it.
    subject: { type: String, required: true },
    message: { type: String, required: true },
    date: { type: String, required: true },
    read: { type: Boolean, default: false },
    status: { type: String, default: 'Pending' }
}, { timestamps: true });

const CareerApplicationSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, maxlength: 300, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    experience: { type: String, required: true },
    reason: { type: String, required: true },
    cvUrl: { type: String, required: true },
    cvKey: { type: String, select: false },
    cvName: { type: String, required: true },
    jobId: String,
    date: { type: String, required: true },
    status: { type: String, default: 'New', enum: ['New', 'Reviewed', 'Rejected', 'Pending'] } // Added Pending to match DataContext
}, { timestamps: true });

const CaseStudySchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    title_bn: String,
    category: { type: String, required: true },
    category_bn: String,
    image: { type: String, required: true }, // Cover photo
    description: { type: String, required: true },
    description_bn: String,
    problem: { type: String, required: true },
    problem_bn: String,
    solution: { type: String, required: true },
    solution_bn: String,
    impact: { type: String, required: true },
    impact_bn: String,
    features: [String],
    features_bn: [String],
    tech: [String],
    gallery: [String],
    growthBefore: String,
    growthAfter: String
}, { timestamps: true });

const PromotionSchema = new mongoose.Schema({
    id: { type: String, default: 'promo_config' },
    isActive: { type: Boolean, default: false },
    offerRate: String,
    serviceName: String,
    serviceName_bn: String,
    expiryDate: String,
    description: String,
    description_bn: String
}, { timestamps: true });

const day = { type: String, match: /^(\d{4}-\d{2}-\d{2})?$/ };
const OfferSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    slug: { type: String, index: true },
    title: { type: String, required: true, maxlength: 140 },
    title_bn: { type: String, maxlength: 140 },
    badge: { type: String, required: true, maxlength: 24 },
    badge_bn: { type: String, maxlength: 24 },
    description: { type: String, required: true, maxlength: 600 },
    description_bn: { type: String, maxlength: 600 },
    // One line for each thing the customer gets.
    includes: { type: String, maxlength: 1500 },
    includes_bn: { type: String, maxlength: 1500 },
    image: String,
    tone: { type: String, enum: ['maroon', 'violet', 'gold', 'blue', 'green', 'rose'], default: 'maroon' },
    startsOn: day,
    endsOn: { ...day, required: true },
    popup: { type: Boolean, default: false },
    isActive: { type: Boolean, default: false }
}, { timestamps: true });

const clock = { type: String, match: /^(([01]\d|2[0-3]):[0-5]\d)?$/ };
const EventSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    slug: { type: String, index: true },
    title: { type: String, required: true, maxlength: 140 },
    title_bn: { type: String, maxlength: 140 },
    type: { type: String, required: true, enum: ['Webinar', 'Workshop', 'Seminar', 'Conference', 'Meetup'] },
    description: { type: String, required: true, maxlength: 300 },
    description_bn: { type: String, maxlength: 300 },
    details: { type: String, maxlength: 6000 },
    details_bn: { type: String, maxlength: 6000 },
    // One line for each subject.
    topics: { type: String, maxlength: 2000 },
    topics_bn: { type: String, maxlength: 2000 },
    audience: { type: String, maxlength: 300 },
    audience_bn: { type: String, maxlength: 300 },
    speaker: { type: String, maxlength: 200 },
    startsOn: day, endsOn: day, startTime: clock, endTime: clock, // Bangladesh time
    mode: { type: String, enum: ['', 'Online', 'In person'], default: '' },
    venue: { type: String, maxlength: 300 },
    fee: { type: String, maxlength: 60 },
    image: String,
    finished: { type: Boolean, default: false },
    registrationOpen: { type: Boolean, default: true },
    isActive: { type: Boolean, default: false }
}, { timestamps: true });

const EventRegistrationSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    eventId: { type: String, required: true },
    eventTitle: { type: String, required: true },
    name: { type: String, required: true, maxlength: 120 },
    email: { type: String, required: true, maxlength: 300, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    phone: { type: String, required: true, maxlength: 40 },
    work: { type: String, maxlength: 160 },
    question: { type: String, maxlength: 1000 },
    visitor: String,
    date: { type: String, required: true },
    read: { type: Boolean, default: false },
    status: { type: String, enum: ['New', 'Confirmed', 'Attended', 'Cancelled'], default: 'New' }
}, { timestamps: true });
// One place for each email address at an event.
EventRegistrationSchema.index({ eventId: 1, email: 1 }, { unique: true });

const requiredDay = { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ };
const GreetingSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    scene: { type: String, required: true, enum: ['new-year', 'language-day', 'flag', 'eid', 'celebration'] },
    title: { type: String, required: true, maxlength: 80 },
    title_bn: { type: String, maxlength: 80 },
    message: { type: String, maxlength: 160 },
    message_bn: { type: String, maxlength: 160 },
    highlight: { type: String, match: /^\d{0,4}$/ },
    startsOn: requiredDay, endsOn: requiredDay,
    seconds: { type: Number, min: 4, max: 20, default: 8 },
    isActive: { type: Boolean, default: false }
}, { timestamps: true });

const NoticeSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    text: { type: String, required: true },
    text_bn: { type: String, required: true },
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

const GalleryItemSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    title_bn: String,
    image: { type: String, required: true },
    date: { type: String, required: true },
    category: { type: String, required: true },
    category_bn: String,
    location: String,
    location_bn: String,
    description: String,
    description_bn: String
}, { timestamps: true });

for (const schema of [MessageSchema, CareerApplicationSchema, EventRegistrationSchema]) {
    schema.add({
        notificationStatus: { type: String, enum: ['pending', 'sending', 'sent', 'failed'], default: 'pending' },
        notificationAttempts: { type: Number, default: 0 },
        notificationNextAttempt: { type: Date, default: Date.now }
    });
    schema.index({ notificationStatus: 1, notificationNextAttempt: 1 });
}

for (const schema of [ServiceSchema, ProjectSchema, BlogSchema, CaseStudySchema, VideoSchema]) {
    schema.add({ slug: { type: String, unique: true, sparse: true }, previousSlugs: [String] });
}

const CourseSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 2400 },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'All levels'], required: true },
    image: String,
    downloadUrl: {
        type: String, required: true, maxlength: 2048,
        validate: {
            validator(value) {
                if (isStarterResource(value)) return true;
                try {
                    const url = new URL(value);
                    return url.protocol === 'https:' && !url.username && !url.password;
                } catch { return false; }
            },
            message: 'Use a valid HTTPS download URL or a bundled course resource',
        },
    },
    published: { type: Boolean, default: false },
}, { timestamps: true });

const TeamMemberSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    roleBn: { type: String, trim: true, maxlength: 120 },
    bio: { type: String, required: true, trim: true, maxlength: 3000 },
    bioBn: { type: String, trim: true, maxlength: 3000 },
    focus: { type: [{ type: String, trim: true, maxlength: 80 }], validate: value => value.length <= 12 },
    image: String,
    email: { type: String, trim: true, maxlength: 300, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    phone: { type: String, trim: true, match: /^\+?[\d\s()-]{7,24}$/ },
    linkedin: { type: String, trim: true, maxlength: 300, match: /^https:\/\/([a-z]+\.)?linkedin\.com\/\S+$/i },
    story: String
}, { timestamps: true });

// A conversation with the website's voice assistant. Sound is never stored.
const VoiceCallSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    secretHash: { type: String, required: true, select: false },
    language: String,
    page: String,
    seconds: { type: Number, default: 0 },
    endedAt: { type: Date, default: null },
    lines: [{ _id: false, who: { type: String, enum: ['caller', 'agent'] }, text: String }],
    name: String,
    phone: String,
    whatsapp: String,
    email: String,
    need: String,
    bestTime: String,
    meeting: String,
    mayContact: { type: String, enum: ['', 'yes', 'no'] },
    summary: String,
    nextStep: String,
    summaryTries: { type: Number, default: 0, select: false },
    status: { type: String, enum: ['New', 'Contacted', 'Closed'], default: 'New' }
}, { timestamps: true });

module.exports = {
    Greeting: mongoose.model('Greeting', GreetingSchema),
    Event: mongoose.model('Event', EventSchema),
    EventRegistration: mongoose.model('EventRegistration', EventRegistrationSchema),
    Offer: mongoose.model('Offer', OfferSchema),
    VoiceCall: mongoose.model('VoiceCall', VoiceCallSchema),
    TeamMember: mongoose.model('TeamMember', TeamMemberSchema),
    Course: mongoose.model('Course', CourseSchema),
    Service: mongoose.model('Service', ServiceSchema),
    Project: mongoose.model('Project', ProjectSchema),
    Review: mongoose.model('Review', ReviewSchema),
    Blog: mongoose.model('Blog', BlogSchema),
    Job: mongoose.model('Job', JobSchema),
    Video: mongoose.model('Video', VideoSchema),
    Carousel: mongoose.model('Carousel', CarouselSchema),
    BuildOption: mongoose.model('BuildOption', BuildOptionSchema),
    Message: mongoose.model('Message', MessageSchema),
    CareerApplication: mongoose.model('CareerApplication', CareerApplicationSchema),
    CaseStudy: mongoose.model('CaseStudy', CaseStudySchema),
    Promotion: mongoose.model('Promotion', PromotionSchema),
    Notice: mongoose.model('Notice', NoticeSchema),
    GalleryItem: mongoose.model('GalleryItem', GalleryItemSchema)
};
