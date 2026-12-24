import { TwoTone } from './components/TwoTone';
import './styles/section-title.css';
import internationalPages from '../shared/international-pages.json';
import { InternationalPage } from './components/pages/InternationalPage';
import { HotPlateWalkthrough } from './components/case-studies/HotPlateWalkthrough';
import { InstagramUpdates } from './components/editorial/InstagramUpdates';
import restaurant from '../shared/restaurant-service.json';
import { RestaurantWebsiteService } from './components/services/RestaurantWebsiteService';
import { officialSocialLinks } from './data/social-links';
import { ProjectEstimator } from './components/studio/ProjectEstimator';
import { trackGrowth } from './utils/growthAnalytics';
import { VisitorTracker } from './components/VisitorTracker';
import { useDialog } from './utils/useDialog';
import './styles/mobile-navigation.css';
import './styles/admin-login.css';
import { ProjectPathfinder } from './components/studio/ProjectPathfinder';
import { AcademySample } from './components/pages/AcademySample';
import { AcademyPage } from './components/pages/AcademyPage';
import { ClientDelivery } from './components/editorial/ClientDelivery';

import { EditorialSection, TechnologyExperience } from './components/editorial/HomeEditorial';
import './styles/footer-experience.css';
import { CaseStudyExperience } from './components/case-studies/CaseStudyExperience';
import { DocumentedWork, RESTAURANT_CASE } from './components/projects/DocumentedWork';
import { ConceptDetail } from './components/projects/ConceptDetail';
import { ProjectShowcase } from './components/projects/ProjectShowcase';
import { ServiceCategoryPreview, ServiceCatalogPage } from './components/services/ServiceCatalog';
import { PremiumExperience, EngineeringExperience } from './components/experience/PremiumExperience';
import React, { useState, useEffect, useLayoutEffect, lazy, Suspense } from 'react';
import {
    X, ChevronRight, Check,
    Code2, Globe,
    ArrowRight,
    Linkedin, Instagram, Facebook, Youtube,
    Shield, Zap, Briefcase,
    ShieldCheck,
    Lock, Mail, Eye, EyeOff, ArrowLeft, ExternalLink, Share2,
    Cpu, Activity, Image as ImageIcon,
    FileSignature, Scale, Building2
} from 'lucide-react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation, useParams, Navigate } from 'react-router-dom';

// Imports
import { Toaster, toast } from 'sonner';
import { DataProvider, useData, Project } from './context/DataContext';
import { ADMIN_SESSION_ENDED, ApiError, apiRequest } from './utils/api';
const AgentLandingPage = lazy(() => import('./components/pages/AgentLandingPage').then(module => ({ default: module.AgentLandingPage })));
const AdminDashboard = lazy(() => import('./components/AdminDashboard').then(module => ({ default: module.AdminDashboard })));
import { GalleryPage } from './components/pages/GalleryPage';

import { SEO } from './components/SEO';
import { clients, ClientWordmark } from './data/partners';
import siteSeo from '../shared/site-seo.json';
import serviceSeo from '../shared/service-seo.json';
import { ClientStories } from './components/trust/ClientStories';
import { HIDDEN_CASE_STUDY_IDS, HIDDEN_CASE_STUDY_SLUGS } from './data/hidden-content';
import './styles/trust.css';
import {
    StatsCounter,
    JourneyRoadmap,
    HeroCarousel, BuildPage,
    PricingDetailed,
    TestimonialSlider, PremiumComparison, ContactFormWithMap,
    RizqAIBot, FeatureDetail, HomeSkeleton,
    AboutSkeleton, ContactSkeleton,
    ServicesSkeleton, ProjectsSkeleton, AboutHero,
    SectionTitle, XLogo, MediumLogo, WhatsAppLogo
} from './components/premium/UIComponents';
import { BlogPage, VideosPage, VideoDetail, BlogDetail, CareersPage } from './components/pages/ExtraPages';
import { TeamPage, TeamProfile, TeamSection } from './components/pages/TeamProfiles';
import teamRoster from './data/team-members.json';
import FounderPage from './components/pages/FounderPage';
import { Vision2030Page } from './components/pages/Vision2030Page';
import { PrivacyPolicy, TermsOfService } from './components/LegalPages';
import { PromotionOverlay } from './components/premium/PromotionOverlay';
import { CookieConsent } from './components/premium/CookieConsent';
import { FAQSection } from './components/premium/FAQSection';
import { NoticeBar } from './components/premium/NoticeBar';
import { RegisteredCompanyPage } from './components/pages/RegisteredCompanyPage';
import { GoogleTranslate } from './components/premium/GoogleTranslate';

// --- Utils ---
import { getSlug, matchesContent } from './utils/content';
export { getSlug } from './utils/content';

const paymentMethods = [
    { name: 'Visa', logo: 'visa.webp' },
    { name: 'Mastercard', logo: 'mastercard.svg' },
    { name: 'American Express', logo: 'amex.svg' },
    { name: 'Payoneer', logo: 'payoneer.svg' },
    { name: 'Google Pay', logo: 'google-pay.webp' },
    { name: 'RedotPay', logo: 'redotpay.svg' },
    { name: 'bKash', logo: 'bkash.webp' },
    { name: 'Nagad', logo: 'nagad.webp' },
    { name: 'Rocket', logo: 'rocket.webp' },
];

// --- Premium UI Components (Internal) ---

const ButtonPremium = ({ children, onClick, className = "", variant = "primary" }: any) => {
    const baseClass = "px-8 py-4 rounded-full font-medium transition-all duration-300 flex items-center justify-center gap-3 text-sm tracking-wide";
    const variants = {
        primary: "bg-[#500000] text-white hover:bg-[#3a0000] shadow-[0_10px_20px_rgba(80,0,0,0.2)] hover:shadow-[0_15px_30px_rgba(80,0,0,0.3)] transform hover:-translate-y-1",
        glass: "bg-white border border-gray-200 text-[#500000] hover:bg-gray-50 hover:border-gray-300 shadow-sm",
        outline: "border border-[#500000]/20 text-[#500000] hover:bg-[#500000] hover:text-white"
    };

    return (
        <button onClick={onClick} className={`${baseClass} ${variants[variant as keyof typeof variants]} ${className}`}>
            {children}
        </button>
    );
};

// --- Skeletons ---

const AdminBootSkeleton = () => (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#3a0000] text-white font-sans">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#500000] to-[#500000] flex items-center justify-center shadow-2xl shadow-[#500000]/60 mb-5 border border-white/10 animate-pulse">
            <Shield size={26} className="text-[#f4ebeb]" />
        </div>
        <div className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#c19797] mb-1.5">RizQara Tech</div>
        <div className="text-base font-semibold text-[#fdf2f6] tracking-tight mb-6">Administrator Console</div>
        <div className="w-32 h-1 bg-white/10 rounded-full overflow-hidden relative">
            <div className="h-full w-1/2 bg-gradient-to-r from-[#500000] to-[#d4afaf] rounded-full animate-pulse" />
        </div>
    </div>
);

const DetailSkeleton = () => (
    <div className="container mx-auto px-6 py-24 min-h-screen">
        <div className="mb-12 animate-pulse w-32 h-6 bg-gray-200 rounded-full"></div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-16">
            <div>
                <div className="h-16 md:h-24 bg-gray-200 rounded-2xl w-full mb-8 animate-pulse"></div>
                <div className="h-16 md:h-24 bg-gray-200 rounded-2xl w-3/4 mb-12 animate-pulse"></div>
                <div className="space-y-4">
                    <div className="h-4 bg-gray-200 rounded w-full animate-pulse"></div>
                    <div className="h-4 bg-gray-200 rounded w-full animate-pulse"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3 animate-pulse"></div>
                </div>
            </div>
            <div className="aspect-video bg-gray-200 rounded-3xl animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="h-64 bg-gray-200 rounded-3xl animate-pulse"></div>
            <div className="h-64 bg-gray-200 rounded-3xl animate-pulse"></div>
            <div className="h-64 bg-gray-200 rounded-3xl animate-pulse"></div>
        </div>
    </div>
);

// --- Detail Components ---

const CaseStudiesPage = () => <><div className="rq-stories-page"><ClientStories page /></div><CaseStudyExperience page secondary /></>;

const CaseStudyDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { caseStudies, language, t, secondaryLoading: loading } = useData();

    const found = caseStudies.find(s =>
        matchesContent(s, id)
    );
    const hidden = HIDDEN_CASE_STUDY_SLUGS.has(String(id)) || (found && HIDDEN_CASE_STUDY_IDS.has(found.id));
    const study = hidden ? undefined : found;

    useEffect(() => {
        if (hidden) navigate('/case-studies', { replace: true });
    }, [hidden, navigate]);

    useLayoutEffect(() => {
        if (!loading && study && String(study.id) === id) {
            const slug = getSlug(study);
            if (slug) navigate(`/case-studies/${slug}`, { replace: true });
        }
    }, [id, study, loading, navigate]);

    if (loading) return <DetailSkeleton />;
    if (!study) return <div className="pt-32 text-center text-gray-900 min-h-screen">Case Study not found</div>;

    const title = language === 'bn' ? (study.title_bn || study.title) : study.title;
    const description = language === 'bn' ? (study.description_bn || study.description) : study.description;
    const problem = language === 'bn' ? (study.problem_bn || study.problem) : study.problem;
    const solution = language === 'bn' ? (study.solution_bn || study.solution) : study.solution;
    const impact = language === 'bn' ? (study.impact_bn || study.impact) : study.impact;
    const techs = study.tech || [];
    const features = language === 'bn' && study.features_bn ? study.features_bn : (study.features || []);

    const handleShare = async () => {
        const url = window.location.href;
        if (navigator.share) {
            try {
                await navigator.share({ title: title, text: description, url: url });
            } catch (error) { console.log('Error sharing', error); }
        } else {
            try {
                await navigator.clipboard.writeText(url);
                toast.success('Link copied to clipboard!');
            } catch (err) {
                const textArea = document.createElement("textarea");
                textArea.value = url;
                textArea.style.position = "fixed";
                textArea.style.left = "-9999px";
                textArea.style.top = "0";
                document.body.appendChild(textArea);
                textArea.focus();
                textArea.select();
                try {
                    const successful = document.execCommand('copy');
                    if (successful) toast.success('Link copied to clipboard!');
                } catch (e) { prompt("Copy this link:", url); }
                document.body.removeChild(textArea);
            }
        }
    };

    return (
        <div className="container mx-auto px-6 py-24 min-h-screen">
            <SEO
                title={`${title} | Case Study | RizQara Tech`}
                description={description}
                canonical={`https://www.rizqara.tech/case-studies/${getSlug(study)}`}
                image={study.image.startsWith('/images/') ? `https://www.rizqara.tech${study.image}` : study.image.startsWith('https://') ? study.image : undefined}
            />

            <button onClick={() => navigate('/case-studies')} className="flex items-center text-gray-500 hover:text-[#500000] mb-12 transition-colors group">
                <div className="p-2 rounded-full bg-gray-100 group-hover:bg-gray-200 mr-4 transition-colors">
                    <ArrowRight className="rotate-180" size={20} />
                </div>
                <span className="text-sm uppercase tracking-widest font-bold">{t('back')}</span>
            </button>

            <div className="rounded-3xl overflow-hidden mb-12 border border-gray-200 shadow-2xl bg-gray-50 flex justify-center items-center min-h-[300px] max-h-[70vh]">
                <img src={study.image} alt={title} className="max-w-full max-h-full object-contain" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                <div className="lg:col-span-2">
                    <div className="flex items-center gap-4 mb-6">
                        <span className="px-4 py-1 rounded-full border border-gray-200 text-xs font-bold text-gray-600 uppercase tracking-wider">{study.category}</span>
                        <span className="px-4 py-1 rounded-full bg-[#500000] text-white text-xs font-bold uppercase tracking-wider">{study.id === 'rizqara-admin-sign-in' ? (language === 'bn' ? 'নিজস্ব প্রজেক্ট' : 'In-house project') : (language === 'bn' ? 'কেস স্টাডি' : 'Case study')}</span>
                    </div>
                    <h1 className="text-5xl font-black text-[#500000] mb-8">{title}</h1>
                    <p className="text-xl text-gray-600 leading-relaxed mb-12 font-light whitespace-pre-line">
                        {description}
                    </p>

                    {study.gallery?.length ? (
                        <a href="#case-study-gallery" className="rq-case-gallery-jump">
                            {language === 'bn' ? 'প্রজেক্টের ছবি দেখুন' : 'View project gallery'} <ArrowRight size={17} aria-hidden="true" />
                        </a>
                    ) : null}

                    {study.id === RESTAURANT_CASE && <HotPlateWalkthrough bn={language === 'bn'} />}

                    {study.id === RESTAURANT_CASE && (
                        <Link className="rq-case-gallery-jump" to={restaurant.path}>
                            {language === 'bn' ? restaurant.titleBn : restaurant.title} <ArrowRight size={17} aria-hidden="true" />
                        </Link>
                    )}

                    <div className="pb-24">
                        {/* Problem Section */}
                        <div className="mb-40">
                            <h3 className="text-2xl font-bold text-gray-900 mb-12 flex items-center gap-3">
                                <Activity className="text-[#500000]" size={24} />
                                {language === 'bn' ? 'প্রধান সমস্যা' : 'The Challenge'}
                            </h3>
                            <div className="p-8 bg-gray-50 rounded-2xl border border-gray-100 text-lg text-gray-700 leading-relaxed shadow-sm whitespace-pre-line">
                                {problem}
                            </div>
                        </div>

                        {/* Solution Section */}
                        <div className="pt-20 mb-40">
                            <h3 className="text-2xl font-bold text-gray-900 mb-12 flex items-center gap-3">
                                <Cpu className="text-[#500000]" size={24} />
                                {language === 'bn' ? 'সমাধান এবং কৌশল' : 'Our Solution'}
                            </h3>
                            <div className="p-8 bg-white rounded-2xl border border-gray-100 shadow-md text-lg text-gray-700 leading-relaxed whitespace-pre-line">
                                {solution}
                            </div>
                        </div>

                        {/* Impact Section */}
                        <div className="pt-20 mb-40">
                            <h3 className="text-2xl font-bold text-gray-900 mb-12 flex items-center gap-3">
                                <Zap className="text-[#500000]" size={24} />
                                {language === 'bn' ? 'ফলাফল' : 'Outcome'}
                            </h3>
                            <div className="p-8 bg-[#500000]/5 rounded-2xl border border-[#500000]/10 text-lg text-gray-700 leading-relaxed shadow-sm whitespace-pre-line">
                                {impact}
                            </div>
                        </div>

                        {/* Key Results */}
                        {features.length > 0 && (
                            <div className="pt-20 mb-40">
                                <h3 className="text-2xl font-bold text-gray-900 mb-12">{language === 'bn' ? 'মূল ফিচার' : 'Key Features'}</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {features.map((f: string, i: number) => (
                                        <div key={i} className="flex items-center gap-4 p-6 bg-white rounded-2xl border border-gray-100 shadow-sm transition-all hover:shadow-md">
                                            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                                                <Check className="text-green-600" size={16} strokeWidth={3} />
                                            </div>
                                            <span className="text-gray-700 font-medium">{f}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Tech Stack */}
                        {techs.length > 0 && (
                            <div className="pt-20 mb-40">
                                <h3 className="text-2xl font-bold text-gray-900 mb-12">{language === 'bn' ? 'ব্যবহৃত প্রযুক্তি' : 'Technologies Used'}</h3>
                                <div className="flex flex-wrap gap-4">
                                    {techs.map((t: string, i: number) => (
                                        <div key={i} className="px-8 py-4 rounded-2xl bg-gray-50 border border-gray-100 text-[#500000] font-black text-sm uppercase tracking-widest shadow-sm transition-all hover:bg-white hover:shadow-md">
                                            {t}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Gallery */}
                        {study.gallery && study.gallery.length > 0 && (
                            <div id="case-study-gallery" className="pt-20 animate-in slide-in-from-bottom-8 duration-700 mb-40">
                                <h3 className="text-2xl font-bold text-gray-900 mb-12 flex items-center gap-2">
                                    <ImageIcon size={24} className="text-[#500000]" /> Project Showcase
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {study.gallery.map((img: string, i: number) => (
                                        <a key={img + i} href={img} target="_blank" rel="noopener noreferrer"
                                            className="group rounded-3xl overflow-hidden border border-gray-200 shadow-md relative h-80 bg-gray-50 flex justify-center items-center cursor-zoom-in">
                                            <img
                                                src={img}
                                                alt={`${title} · Project image ${i + 1}`}
                                                className="max-w-full max-h-full object-contain transition-transform duration-700 group-hover:scale-105"
                                            />
                                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors pointer-events-none" />
                                         </a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="lg:col-span-1">
                    <div className="sticky top-32 space-y-12">
                        {/* Summary Card */}
                        <div className="p-8 bg-white border border-gray-100 rounded-3xl shadow-sm space-y-6">
                            <h4 className="text-lg font-bold text-gray-900 border-b border-gray-50 pb-4">Case Summary</h4>

                            <div>
                                <p className="text-xs font-black text-[#500000]/40 uppercase tracking-widest mb-1">Category</p>
                                <p className="text-gray-900 font-bold">{study.category}</p>
                            </div>

                            <div>
                                <p className="text-xs font-black text-[#500000]/40 uppercase tracking-widest mb-1">Type</p>
                                <p className="text-gray-900 font-bold">Featured Case Study</p>
                            </div>

                            <div>
                                <p className="text-xs font-black text-[#500000]/40 uppercase tracking-widest mb-4">Share this case study</p>
                                <ButtonPremium variant="glass" className="w-full justify-center" onClick={handleShare}>
                                    <Share2 size={18} /> Share Case Study
                                </ButtonPremium>
                            </div>

                            <hr className="border-gray-50" />

                            <div className="space-y-4">
                                <h5 className="text-xl font-bold text-gray-900 leading-tight">Ready for a similar transformation?</h5>
                                <p className="text-gray-500 text-sm leading-relaxed">
                                    Let's discuss how we can help you achieve similar results for your business.
                                </p>
                                <ButtonPremium className="w-full justify-center group" onClick={() => navigate('/contact')}>
                                    Start Your Project <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                                </ButtonPremium>
                            </div>
                        </div>

                        {/* Consultation Card */}
                        <div className="p-8 bg-gray-900 rounded-3xl shadow-xl relative overflow-hidden group">
                            <div className="absolute -right-8 -top-8 w-32 h-32 bg-[#500000]/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />
                            <h4 className="text-xl font-bold text-white mb-3 relative z-10">Expert Advice?</h4>
                            <p className="text-white/60 text-sm mb-8 leading-relaxed relative z-10">Get a 30-minute consultation with our lead technical architect to discuss your vision.</p>
                            <button
                                onClick={() => { trackGrowth('booking_clicked'); window.open(bookingUrl, '_blank', 'noopener,noreferrer'); }}
                                className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest bg-white text-[#500000] px-6 py-3 rounded-xl hover:bg-[#500000] hover:text-white transition-all shadow-xl active:scale-95 group/btn"
                            >
                                Book Strategy Call <ArrowRight size={18} className="group-hover/btn:translate-x-2 transition-transform" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const bookingUrl = 'https://cal.com/rizqara-tech-a8z6yt';

const serviceExamples: Record<string, string[]> = {
    'custom-website-development': ['maison-vale'],
    'web-applications': ['parcelio'],
    'saas-platforms': ['relay-desk'],
    'business-management-systems': ['pocketstock', 'fieldnote'],
    'e-commerce-platforms': ['kinfolk-shop'],
    'custom-dashboards-portals': ['meterline'],
    'inventory-management': ['pocketstock'],
    'ai-agents-chatbots': ['relay-desk'],
    'ai-customer-support': ['relay-desk'],
    'android-applications': ['aurelia', 'fieldnote'],
    'ios-applications': ['aurelia'],
    'cross-platform-applications': ['aurelia', 'fieldnote'],
    'business-mobile-applications': ['fieldnote'],
    'uiux-research-design': ['access-lab'],
    'figma-prototypes': ['access-lab', 'aurelia'],
    'saas-dashboard-design': ['meterline', 'relay-desk'],
    'business-intelligence-dashboards': ['meterline'],
};

const restaurantExamples = new Set([
    'custom-website-development', 'restaurant-management-systems',
    'booking-appointment-systems', 'website-application-redesign',
]);

type ServiceSeo = { title: string; description: string; faq: { q: Record<'en' | 'bn', string>; a: Record<'en' | 'bn', string> }[] };

const ServiceDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { services, projects, language, t, loading } = useData();

    const service = services.find(s =>
        matchesContent(s, id)
    );

    // Redirect to slug if currently using number ID
    useLayoutEffect(() => {
        if (!loading && service && service.id === id) {
            const slug = getSlug(service);
            if (slug) navigate(`/services/${slug}`, { replace: true });
        }
    }, [id, service, loading, navigate]);

    if (loading) return <DetailSkeleton />;

    if (!service) return <div className="pt-32 text-center text-gray-900 min-h-screen">Service not found</div>;
    if (service.catalogKey === 'ai-sales-agent') return <Navigate to="/ai-agent" replace />;

    const demoImages = service.gallery && service.gallery.length > 0
        ? [service.image, ...service.gallery]
        : [service.image || "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2015&auto=format&fit=crop"];

    const title = language === 'bn' ? (service.title_bn || service.title) : service.title;
    const description = language === 'bn' ? (service.description_bn || service.description) : service.description;
    const capabilities = language === 'bn' ? (service.capabilities_bn || service.capabilities) : service.capabilities;
    const process = language === 'bn' ? (service.process_bn || service.process) : service.process;
    const details = language === 'bn' ? (service.details_bn || service.details) : service.details;

    const serviceKey = service.catalogKey || getSlug(service);
    const seo = (serviceSeo as Record<string, ServiceSeo>)[serviceKey];
    const exampleIds = serviceExamples[serviceKey] || [];
    const examples = exampleIds.flatMap(id => projects.filter(project => project.id === `concept-${id}`));

    const schema = {
        "@context": "https://schema.org",
        "@type": "Service",
        "name": title,
        "description": description,
        "provider": {
            "@type": "Organization",
            "name": "RizQara Tech",
            "url": "https://www.rizqara.tech"
        }
    };

    return (
        <div className="container mx-auto px-6 py-24 min-h-screen">
            <SEO
                title={`${language === 'en' && seo ? seo.title : title} | RizQara Tech`}
                description={language === 'en' && seo ? seo.description : description}
                canonical={`https://www.rizqara.tech/services/${getSlug(service)}`}
                schema={schema}
            />
            <button onClick={() => navigate('/services')} className="flex items-center text-gray-500 hover:text-[#500000] mb-12 transition-colors group">
                <div className="p-2 rounded-full bg-gray-100 group-hover:bg-gray-200 mr-4 transition-colors">
                    <ArrowRight className="rotate-180" size={20} />
                </div>
                <span className="text-sm uppercase tracking-widest font-bold">{t('back')}</span>
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-16">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                    <h1 className="text-5xl md:text-7xl font-black text-[#500000] mb-8 leading-tight">{title}</h1>
                    <p className="text-xl text-gray-600 leading-relaxed mb-12 font-light border-l border-gray-200 pl-6">
                        {description}
                    </p>

                    <div className="space-y-8">
                        <div className="p-8 bg-white border border-gray-200 rounded-2xl shadow-sm">
                            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"><Briefcase size={20} className="text-white bg-[#500000] rounded-full p-0.5" /> Capabilities</h3>
                            <ul className="space-y-3 text-gray-600">
                                {(capabilities || [details]).map((cap, i) => (
                                    <li key={i} className="flex items-start gap-2"><Check size={16} className="text-green-600 mt-1 shrink-0" /> {cap}</li>
                                ))}
                            </ul>
                        </div>

                        <div className="p-8 bg-white border border-gray-200 rounded-2xl shadow-sm">
                            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2"><Zap size={20} className="text-white bg-[#500000] rounded-full p-0.5" /> Our Process</h3>
                            <ul className="space-y-3 text-gray-600">
                                {(process || ["Discovery", "Design", "Development", "Deployment"]).map((step, i) => (
                                    <li key={i} className="flex items-start gap-2"><Check size={16} className="text-green-600 mt-1 shrink-0" /> {step}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </motion.div>

                <div className="space-y-6">
                    {/* Main Featured Image */}
                    <div className="h-80 bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden relative group shadow-md flex justify-center items-center">
                        <img src={demoImages[0]} alt={service.imageAlt || title} className="max-w-full max-h-full object-contain transition-transform duration-700 group-hover:scale-105" />
                        <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors pointer-events-none" />
                    </div>

                    {/* Smaller Grid */}
                    {demoImages.length > 1 && (
                        <div className="grid grid-cols-2 gap-6">
                            <div className={`h-40 bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden relative group shadow-sm flex justify-center items-center ${!demoImages[2] ? 'col-span-2' : ''}`}>
                                <img src={demoImages[1]} alt="Service Details" className="max-w-full max-h-full object-contain transition-transform duration-700 group-hover:scale-105" />
                            </div>
                            {demoImages[2] && (
                                <div className="h-40 bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden relative group shadow-sm flex justify-center items-center">
                                    <img src={demoImages[2]} alt="Tech Stack" className="max-w-full max-h-full object-contain transition-transform duration-700 group-hover:scale-105" />
                                </div>
                            )}
                        </div>
                    )}

                    <div className="p-6 bg-gray-50 border border-gray-200 rounded-2xl shadow-sm">
                        <h4 className="font-bold text-gray-900 mb-2">{t('readyToBuild')}</h4>
                        <p className="text-gray-500 text-sm mb-4">Book a consultation call with our experts to discuss your requirements.</p>
                        <ButtonPremium
                            className="w-full"
                            onClick={() => { trackGrowth('booking_clicked'); window.open(bookingUrl, '_blank', 'noopener,noreferrer'); }}
                        >
                            {language === 'bn' ? 'কল বুক করুন' : 'Book a call'}
                        </ButtonPremium>
                        <Link to="/contact" className="mt-4 inline-block text-sm font-semibold text-[#500000] underline">
                            {language === 'bn' ? 'প্রজেক্টের বিবরণ পাঠান' : 'Send a project brief'}
                        </Link>
                    </div>
                </div>
            </div>

            {seo && (
                <section className="rq-service-faq" aria-labelledby="service-faq">
                    <h2 id="service-faq">{language === 'bn' ? 'সাধারণ প্রশ্ন' : 'Common questions'}</h2>
                    <dl>{seo.faq.map(item => <div key={item.q.en}><dt>{item.q[language]}</dt><dd>{item.a[language]}</dd></div>)}</dl>
                    <Link to="/estimate">{language === 'bn' ? 'প্রজেক্ট এস্টিমেটর খুলুন' : 'Open the project estimator'}</Link>
                </section>
            )}

            <div className="rq-portfolio">
                {restaurantExamples.has(serviceKey) && <DocumentedWork ids={[RESTAURANT_CASE]} />}
                {examples.length > 0 && (
                    <section aria-labelledby="service-examples">
                        <h2 id="service-examples" className="rq-portfolio-gallery-heading">
                            {language === 'bn' ? 'সম্পর্কিত ডিজাইন কনসেপ্ট' : 'Related design concepts'}
                        </h2>
                        <div className="rq-work-grid">
                            {examples.map(project => (
                                <Link key={project.id} to={`/projects/${getSlug(project)}`} className="rq-work-card">
                                    <div className="rq-work-art">
                                        <img src={project.image} alt={project.title} width="1200" height="800" loading="lazy" decoding="async" />
                                    </div>
                                    <div className="rq-work-copy">
                                        <div><h3>{project.title}</h3><p>{project.description}</p></div>
                                        <ArrowRight size={20} aria-hidden="true" />
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
};

const ProjectDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { projects, language, t, loading } = useData();

    const project = projects.find(p =>
        matchesContent(p, id)
    );

    // Redirect to slug if currently using number ID
    useLayoutEffect(() => {
        if (!loading && project && String(project.id) === id) {
            const slug = getSlug(project);
            if (slug) navigate(`/projects/${slug}`, { replace: true });
        }
    }, [id, project, loading, navigate]);

    if (loading && !project) return <DetailSkeleton />;

    if (!project) return <div className="pt-32 text-center text-gray-900 min-h-screen">Project not found</div>;
    if (project.status === 'Concept') return <ConceptDetail project={project} />;

    const title = language === 'bn' ? (project.title_bn || project.title) : project.title;
    const description = language === 'bn' ? (project.description_bn || project.description) : project.description;
    const category = language === 'bn' ? (project.category_bn || project.category) : project.category;

    const handleShare = async () => {
        const url = window.location.href;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: title,
                    text: description,
                    url: url,
                });
            } catch (error) {
                console.log('Error sharing', error);
            }
        } else {
            try {
                await navigator.clipboard.writeText(url);
                toast.success('Link copied to clipboard!');
            } catch (err) {
                // Fallback for copy
                const textArea = document.createElement("textarea");
                textArea.value = url;
                textArea.style.position = "fixed";
                textArea.style.left = "-9999px";
                textArea.style.top = "0";
                document.body.appendChild(textArea);
                textArea.focus();
                textArea.select();
                try {
                    const successful = document.execCommand('copy');
                    if (successful) toast.success('Link copied to clipboard!');
                } catch (e) {
                    prompt("Copy this link:", url);
                }
                document.body.removeChild(textArea);
            }
        }
    };

    const relatedProjects = (projects as Project[]).filter((p: Project) => p.id !== project.id && p.category === project.category).slice(0, 3);

    const schema = {
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        "name": title,
        "description": description,
        "image": project.image,
        "author": {
            "@type": "Organization",
            "name": "RizQara Tech"
        }
    };

    return (
        <div className="container mx-auto px-6 py-24 min-h-screen">
            <SEO
                title={`${title} | RizQara Tech`}
                description={description}
                canonical={`https://www.rizqara.tech/projects/${getSlug(project)}`}
                schema={schema}
                image={project.image}
            />
            <button onClick={() => navigate('/projects')} className="flex items-center text-gray-500 hover:text-[#500000] mb-12 transition-colors group">
                <div className="p-2 rounded-full bg-gray-100 group-hover:bg-gray-200 mr-4 transition-colors">
                    <ArrowRight className="rotate-180" size={20} />
                </div>
                <span className="text-sm uppercase tracking-widest font-bold">{t('back')}</span>
            </button>

            <div className="rounded-3xl overflow-hidden mb-12 border border-gray-200 shadow-2xl bg-gray-50 flex justify-center items-center min-h-[300px] max-h-[70vh]">
                <img src={project.image} alt={title} className="max-w-full max-h-full object-contain" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                <div className="lg:col-span-2">
                    <div className="flex items-center gap-4 mb-6">
                        <span className="px-4 py-1 rounded-full border border-gray-200 text-xs font-bold text-gray-600 uppercase tracking-wider">{category}</span>
                        <span className="px-4 py-1 rounded-full bg-[#500000] text-white text-xs font-bold uppercase tracking-wider">{project.status}</span>
                    </div>
                    <h1 className="text-5xl font-black text-[#500000] mb-8">{title}</h1>
                    <p className="text-xl text-gray-600 leading-relaxed mb-12 font-light whitespace-pre-line">
                        {description}
                    </p>

                    <div className="flex gap-4 mb-12">
                        {project.link && (
                            <ButtonPremium onClick={() => window.open(project.link, '_blank')}>
                                <ExternalLink size={20} /> View Project
                            </ButtonPremium>
                        )}
                        <ButtonPremium variant="glass" onClick={handleShare}>
                            <Share2 size={20} /> Share Project
                        </ButtonPremium>
                    </div>

                    {Array.isArray(project.features) && project.features.length > 0 && (
                        <div className="mb-16">
                            <h3 className="text-2xl font-bold text-gray-900 mb-6">{language === 'bn' ? 'মূল বৈশিষ্ট্য' : 'Key Features'}</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {(language === 'bn' && project.features_bn && project.features_bn.length > 0 ? project.features_bn : (project.features || [])).map((feature: string, i: number) => (
                                    <div key={i} className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-gray-100 shadow-sm transition-all hover:shadow-md">
                                        <div className="w-8 h-8 rounded-full bg-[#500000]/10 flex items-center justify-center shrink-0">
                                            <Check className="text-[#500000]" size={16} />
                                        </div>
                                        <span className="text-gray-700 font-medium">{feature}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {Array.isArray(project.tech) && project.tech.length > 0 && (
                        <div className="mb-16">
                            <h3 className="text-2xl font-bold text-gray-900 mb-6">{language === 'bn' ? 'ব্যবহৃত প্রযুক্তি' : 'Technologies Used'}</h3>
                            <div className="flex flex-wrap gap-3">
                                {project.tech.map((t: string, i: number) => (
                                    <div key={i} className="px-6 py-3 rounded-2xl bg-gray-50 border border-gray-100 text-[#500000] font-black text-xs uppercase tracking-widest shadow-sm transition-all hover:bg-white hover:shadow-md">
                                        {t}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {project.gallery && project.gallery.length > 0 && (
                        <div className="mt-16 animate-in slide-in-from-bottom-8 duration-700">
                            <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                <ImageIcon size={24} className="text-[#500000]" /> Project Gallery
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {project.gallery.map((img, i) => (
                                    <div key={i} className="group rounded-3xl overflow-hidden border border-gray-200 shadow-sm relative h-80 bg-gray-50 flex justify-center items-center cursor-zoom-in">
                                        <img
                                            src={img}
                                            alt={`Gallery ${i + 1}`}
                                            className="max-w-full max-h-full object-contain transition-transform duration-700 group-hover:scale-105"
                                            onClick={() => window.open(img, '_blank')}
                                        />
                                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors pointer-events-none" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="lg:col-span-1 space-y-8">
                    <div className="p-8 bg-white border border-gray-100 rounded-3xl shadow-sm space-y-6 sticky top-32">
                        <h4 className="text-lg font-bold text-gray-900 border-b border-gray-50 pb-4">Project Information</h4>

                        <div>
                            <p className="text-xs font-black text-[#500000]/40 uppercase tracking-widest mb-1">Category</p>
                            <p className="text-gray-900 font-bold">{category}</p>
                        </div>

                        <div>
                            <p className="text-xs font-black text-[#500000]/40 uppercase tracking-widest mb-1">Status</p>
                            <p className="text-gray-900 font-bold">{project.status}</p>
                        </div>

                        {project.link && (
                            <div>
                                <p className="text-xs font-black text-[#500000]/40 uppercase tracking-widest mb-1">Project Link</p>
                                <a href={project.link} target="_blank" rel="noopener noreferrer" className="text-[#500000] font-bold hover:underline transition-all flex items-center gap-2 mt-1">
                                    Visit Live Site <ExternalLink size={16} />
                                </a>
                            </div>
                        )}

                        <div>
                            <p className="text-xs font-black text-[#500000]/40 uppercase tracking-widest mb-4">Share this project</p>
                            <ButtonPremium variant="glass" className="w-full justify-center" onClick={handleShare}>
                                <Share2 size={18} /> Get Project Link
                            </ButtonPremium>
                        </div>
                    </div>

                    <div className="p-8 bg-white border border-gray-100 rounded-3xl shadow-sm relative overflow-hidden group">
                        <div className="absolute -right-8 -top-8 w-32 h-32 bg-[#500000]/5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />
                        <h4 className="text-xl font-bold text-gray-900 mb-3 relative z-10">Have a similar idea?</h4>
                        <p className="text-gray-500 text-sm mb-8 leading-relaxed relative z-10">We specialize in building custom solutions that drive business growth. Let's make it happen.</p>
                        <ButtonPremium className="w-full justify-center relative z-10 hover:shadow-lg transition-all" onClick={() => navigate('/contact')}>
                            Start Your Project <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                        </ButtonPremium>
                    </div>
                </div>
            </div>

            {/* Related Projects - Cross Linking */}
            {relatedProjects.length > 0 && (
                <div className="mt-24 pt-24 border-t border-gray-100">
                    <h3 className="text-3xl font-black text-[#500000] mb-12 uppercase tracking-tight">
                        {language === 'bn' ? 'অনুরূপ প্রকল্প' : 'Similar Projects'}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {(relatedProjects as Project[]).map((p: Project) => (
                            <div role="button" tabIndex={0} onKeyDown={event => { if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); event.currentTarget.click(); } }}
                                key={p.id}
                                className="group cursor-pointer bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500"
                                onClick={() => {
                                    navigate(`/projects/${getSlug(p)}`);
                                    window.scrollTo(0, 0);
                                }}
                            >
                                <div className="aspect-video overflow-hidden">
                                    <img src={p.image} alt={p.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                </div>
                                <div className="p-6">
                                    <h4 className="text-xl font-bold text-gray-900 group-hover:text-[#500000] transition-colors">
                                        {language === 'bn' ? (p.title_bn || p.title) : p.title}
                                    </h4>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

// --- Navbar ---

const Navbar = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const mobileDialog = useDialog(mobileMenuOpen, () => setMobileMenuOpen(false));
    useEffect(() => {
        if (!mobileMenuOpen) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const onResize = () => { if (window.innerWidth >= 1024) setMobileMenuOpen(false); };
        window.addEventListener('resize', onResize);
        return () => { document.body.style.overflow = previous; window.removeEventListener('resize', onResize); };
    }, [mobileMenuOpen]);
    const location = useLocation();
    useEffect(() => { setMobileMenuOpen(false); }, [location.pathname]);
    const { t, language } = useData();

    const links = [
        { name: t('home'), path: '/' },
        { name: t('about'), path: '/about' },
        { name: t('services'), path: '/services' },
        { name: t('projects'), path: '/projects' },
        { name: t('caseStudies'), path: '/case-studies' },
        { name: language === 'bn' ? 'একাডেমি' : 'Academy', path: '/academy' },
        { name: language === 'bn' ? 'গ্যালারি' : 'Gallery', path: '/gallery' },
        { name: t('contact'), path: '/contact' }
    ];

    const isActive = (path: string) =>
        location.pathname === path || (path !== '/' && location.pathname.startsWith(path + '/'));

    return (
        <>
            <header className="rq-site-header">
                <div className="rq-announcement">
                    <div className="rq-announcement-inner">
                        {Date.now() < Date.parse('2026-12-13T00:00:00+06:00') && (
                            <Link to="/contact" className="rq-announcement-offer">
                                <span>12:12</span> {language === 'bn' ? '১২ ডিসেম্বর ১০% ছাড়' : '10% off on December 12'}
                            </Link>
                        )}
                        <GoogleTranslate />
                    </div>
                </div>
            <nav aria-label="Main navigation" className="rq-navigation">
            <div className="rq-nav-inner container mx-auto px-6 flex justify-between items-center">
                <Link to="/" className="rq-brand text-2xl font-black tracking-tighter cursor-pointer flex items-center gap-2 text-[#500000]">
                    <span>RIZQARA TECH</span>
                </Link>

                <div className="rq-nav-links hidden lg:flex items-center">
                    {links.map(link => (
                        <Link
                            key={link.path}
                            aria-current={isActive(link.path) ? "page" : undefined}
                            to={link.path}
                            className="rq-nav-link"
                        >
                            {link.name}
                        </Link>
                    ))}
                </div>

                <div className="hidden lg:flex items-center gap-4">
                    <button
                        onClick={() => { trackGrowth('booking_clicked'); window.open(bookingUrl, '_blank', 'noopener,noreferrer'); }}
                        type="button"
                        className="rq-nav-cta px-6 py-3 bg-[#500000] text-white rounded-full font-bold text-sm hover:bg-[#3a0000] transition-colors shadow-[0_5px_15px_rgba(80,0,0,0.3)] flex items-center gap-2"
                    >
                        {t('freeAudit')}
                    </button>
                </div>

                <div className="lg:hidden flex items-center gap-4">
                    <button type="button" aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"} aria-expanded={mobileMenuOpen} aria-controls="rq-mobile-navigation" className="rq-menu-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                        <span className="rq-menu-lines" aria-hidden="true"><i/><i/></span>
                    </button>
                </div>
            </div>
            </nav>
            </header>

            <AnimatePresence>
                {mobileMenuOpen && <motion.div className="rq-mobile-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={() => setMobileMenuOpen(false)}>
                    <motion.div ref={mobileDialog} role="dialog" aria-modal="true" aria-label="Navigation menu" id="rq-mobile-navigation" className="rq-mobile-panel" initial={{opacity:0,y:-12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:.2}} onClick={e=>e.stopPropagation()}>
                        <header><Link to="/" onClick={()=>setMobileMenuOpen(false)}>RIZQARA TECH</Link><button className="rq-menu-close" aria-label="Close navigation" onClick={()=>setMobileMenuOpen(false)}><X size={20}/></button></header>
                        <div className="rq-mobile-menu-body">
                        <nav aria-label="Mobile navigation">{links.map(link=><Link key={link.path} to={link.path} aria-current={isActive(link.path)?'page':undefined} onClick={()=>setMobileMenuOpen(false)}>{link.name}</Link>)}</nav>
                        <div className="rq-mobile-contact"><span>{language==='bn'?'নতুন কিছু তৈরি করি':'LET’S MAKE SOMETHING GREAT'}</span><a href={bookingUrl} target="_blank" rel="noopener noreferrer" onClick={()=>{trackGrowth('booking_clicked');setMobileMenuOpen(false);}}>{t('freeAudit')}</a><a className="rq-mobile-email" href="mailto:rizqaratech@gmail.com">rizqaratech@gmail.com</a></div>
                        </div><footer><span>Dhaka · Barisal</span><span>Ideas beyond borders</span></footer>
                    </motion.div>
                </motion.div>}
            </AnimatePresence>
        </>
    );
};

// --- Home Page Components ---

const CaseStudyShowcase = () => <CaseStudyExperience secondary />;

// --- Footer ---

const Footer = () => {
    const { language, t, addMessage } = useData();


    return (
        <footer className="rq-footer rq-footer-premium bg-gray-50 text-gray-900 pt-20 pb-8 mt-32 border-t border-gray-200 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#500000] via-red-600 to-[#500000]"></div>

            <div className="container mx-auto px-6">
                <div className="rq-footer-intro"><span>RIZQARA TECH / {language === 'bn' ? 'পরবর্তী অধ্যায়' : 'YOUR NEXT CHAPTER'}</span><a href="mailto:rizqaratech@gmail.com">rizqaratech@gmail.com</a></div>
                {/* CTA Banner */}
                <div className="mb-16">
                    <div className="rq-footer-cta bg-gradient-to-r from-[#500000] to-[#3a0000] rounded-2xl p-8 md:p-10 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
                        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/5 rounded-full pointer-events-none" />
                        <div>
                            <span className="text-red-200 text-xs font-black uppercase tracking-widest block mb-2">
                                {language === 'bn' ? 'রিজকারা টেক-এর সাথে কাজ করুন' : 'HAVE SOMETHING IN MIND?'}
                            </span>
                            <h3 className="text-2xl md:text-3xl font-black tracking-tight">
                                {language === 'bn' ? 'আজই আপনার প্রজেক্ট শুরু করুন' : "Great ideas deserve extraordinary execution."}
                            </h3>
                        </div>
                        <a
                            href="https://wa.me/message/CSYKXUISDAIVI1"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-shrink-0 flex items-center justify-center gap-3 px-8 py-4 text-white rounded-xl font-black text-sm transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0"
                            style={{ backgroundColor: '#ffffff', color: '#500000' }}
                        >
                            <WhatsAppLogo size={22} />
                            {language === 'bn' ? 'মার্কেটিং টিমের সাথে কথা বলুন' : 'Let’s talk about it'}
                        </a>
                    </div>
                </div>

                <div className="rq-footer-columns grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
                    <div className="lg:col-span-2">
                        <div className="flex items-center gap-4 mb-6 flex-wrap">
                            <h2 className="text-3xl font-black tracking-tighter text-[#500000]">RIZQARA TECH</h2>
                            <Link
                                to="/vision-2030"
                                className="relative px-3 py-1 rounded-full overflow-hidden group border border-[#500000]/20 inline-flex items-center justify-center shadow-sm bg-white hover:bg-red-50/50 transition-colors"
                            >
                                <span className="relative z-10 text-[#500000] font-black text-[10px] uppercase tracking-[0.1em] flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                                    Vision 2030
                                </span>
                            </Link>
                        </div>
                        <p className="text-gray-600 text-sm leading-relaxed mb-6 max-w-sm">
                            {language === 'bn' ? "রিজকারা টেক একটি প্রিমিয়ার সফটওয়্যার ডেভেলপমেন্ট এজেন্সি যা এন্টারপ্রাইজ-গ্রেড সমাধান প্রদান করে।" : "Rizqara Tech is a premier software development company delivering enterprise-grade solutions."}
                        </p>
                        
                        {/* Social Icons */}
                        <div className="flex gap-4 flex-wrap items-center">
                            {[
                                { name: 'X', Icon: XLogo, link: 'https://x.com/Rizqaratech' },
                                { name: 'Facebook', Icon: Facebook, link: officialSocialLinks.facebook },
                                { name: 'LinkedIn', Icon: Linkedin, link: 'https://www.linkedin.com/company/rizqara-tech' },
                                { name: 'Instagram', Icon: Instagram, link: officialSocialLinks.instagram },
                                { name: 'Medium', Icon: MediumLogo, link: 'https://medium.com/@rizqaratech' },
                                { name: 'YouTube', Icon: Youtube, link: 'https://www.youtube.com/@rizqaratech' }
                            ].map(({ name, Icon, link }, i) => (
                                <a
                                    key={i}
                                    aria-label={name}
                                    href={link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-3 bg-white border border-gray-200 rounded-full text-gray-500 hover:bg-[#500000] hover:text-white hover:border-[#500000] transition-colors cursor-pointer group shadow-sm flex items-center justify-center"
                                >
                                    <Icon size={18} className="group-hover:scale-110 transition-transform" />
                                </a>
                            ))}
                        </div>

                        <Link to="/registered-company" className="mt-6 flex items-center gap-2 text-gray-600 hover:text-[#500000] transition-colors inline-flex w-fit group">
                            <Building2 size={16} className="text-[#500000] group-hover:scale-110 transition-transform" />
                            <span className="text-sm font-semibold tracking-wide">
                                {language === 'bn' ? 'নিবন্ধিত কোম্পানি' : 'Registered Company'}
                            </span>
                        </Link>

                        <div className="mt-8 border-t border-gray-200 pt-6">
                            <h4 className="text-xs font-black text-[#500000] uppercase tracking-widest mb-3 flex items-center gap-2">
                                <Shield size={14} />
                                {language === 'bn' ? "নিরাপদ পেমেন্ট পদ্ধতি" : "Secure Payment Methods"}
                            </h4>
                            <ul className="rq-payment-marks" role="list">
                                {paymentMethods.map(({ name, logo }) => (
                                    <li key={logo}>
                                        <img src={`/images/payments/${logo}`} alt={name} loading="lazy" decoding="async" />
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Company Column */}
                    <div className="self-start">
                        <h3 className="text-gray-900 font-bold mb-6 text-base uppercase tracking-wider">{t('company')}</h3>
                        <ul className="space-y-3 text-sm text-gray-600">
                            {[
                                { key: 'home', path: '/' },
                                { key: 'about', path: '/about' },
                                { key: 'careers', path: '/careers' },
                                { key: 'contact', path: '/contact' },
                                { key: language === 'bn' ? 'ইনস্টাগ্রাম আপডেট' : 'Instagram updates', path: '/updates' }
                            ].map(item => (
                                <li key={item.key}>
                                    <Link
                                        to={item.path}
                                        className="hover:text-[#500000] cursor-pointer transition-colors flex items-center gap-2 group w-full"
                                    >
                                        <ChevronRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity text-[#500000]" />
                                        {t(item.key as any)}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <div className="rq-footer-extra">
                            <h4>{language === 'bn' ? 'যোগাযোগ করুন' : 'Direct contact'}</h4>
                            <a href="tel:+8801343042761">+880 1343-042761</a>
                            <a href="mailto:rizqaratech@gmail.com">rizqaratech@gmail.com</a>
                            <a href="mailto:rizqarateam@gmail.com">rizqarateam@gmail.com</a>
                            <a href="mailto:info.rizqaratech@gmail.com">info.rizqaratech@gmail.com</a>
                            <div className="rq-footer-location"><span>{language === 'bn' ? 'আমাদের অবস্থান' : 'OUR LOCATIONS'}</span><p>{language === 'bn' ? 'ঢাকা ও বরিশাল, বাংলাদেশ' : 'Dhaka & Barisal, Bangladesh'}</p></div>
                        </div>
                    </div>

                    {/* Solutions Column */}
                    <div className="self-start">
                        <h3 className="text-gray-900 font-bold mb-6 text-base uppercase tracking-wider">{t('solutions')}</h3>
                        <ul className="space-y-3 text-sm text-gray-600">
                            {[
                                { key: 'services', path: '/services' },
                                { key: 'projects', path: '/projects' },
                                { key: 'caseStudies', path: '/case-studies' },
                                { key: 'team', path: '/team' }
                            ].map(item => (
                                <li key={item.key}>
                                    <Link
                                        to={item.path}
                                        className="hover:text-[#500000] cursor-pointer transition-colors flex items-center gap-2 group w-full"
                                    >
                                        <ChevronRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity text-[#500000]" />
                                        {t(item.key as any)}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <div className="rq-footer-extra">
                            <h4>{language === 'bn' ? 'আমাদের দক্ষতা' : 'Our expertise'}</h4>
                            {[
                                ['software-web-development', 'Software & Web', 'সফটওয়্যার ও ওয়েব'],
                                ['business-management-solutions', 'Business systems', 'ব্যবসা পরিচালনা'],
                                ['ai-automation', 'AI & Automation', 'AI ও অটোমেশন'],
                                ['mobile-application-development', 'Mobile applications', 'মোবাইল অ্যাপ'],
                                ['uiux-creative-design', 'UI/UX & Branding', 'UI/UX ও ব্র্যান্ডিং'],
                                ['digital-marketing-growth', 'Marketing & Growth', 'মার্কেটিং ও প্রবৃদ্ধি'],
                                ['enterprise-custom-solutions', 'Enterprise solutions', 'এন্টারপ্রাইজ সমাধান']
                            ].map(([id,en,bn]) => <Link key={id} to={`/services#${id}`}>{language === 'bn' ? bn : en}</Link>)}
                        </div>


                    </div>

                    <div className="lg:col-span-1 rq-newsletter-card">
                        <div className="rq-newsletter-emblem" aria-hidden="true">✉</div>
                        <h3 className="text-gray-900 font-bold mb-6 text-base uppercase tracking-wider">{t('newsletter')}</h3>
                        <h4 className="rq-newsletter-title">{language === 'bn' ? 'আগামীর খবর, আপনার ইনবক্সে।' : <>A little insight.<br/>A lot of possibility.</>}</h4>
                        <p className="text-sm text-gray-600 mb-4">{language === 'bn' ? "সর্বশেষ আপডেট এবং অফারের জন্য সাবস্ক্রাইব করুন।" : "Subscribe for latest updates and offers."}</p>
                        <form onSubmit={async (e) => {
                            e.preventDefault();
                            const form = e.target as HTMLFormElement;
                            const email = (form.elements.namedItem('email') as HTMLInputElement).value;
                            try {
                                await addMessage({
                                    name: 'Subscriber',
                                    email: email,
                                    subject: 'New Newsletter Subscriber',
                                    message: 'User subscribed to newsletter',
                                    type: 'Contact'
                                });
                                toast.success('Subscribed successfully!');
                                form.reset();
                            } catch (err) {
                                console.error(err);
                                toast.error('Failed to subscribe.');
                            }
                        }} className="flex flex-col gap-3">
                            <input aria-label="Newsletter email address" name="email" type="email" placeholder={language === 'bn' ? "আপনার ইমেইল দিন" : "Enter your email"} required className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#500000] transition-colors" />
                            <button type="submit" className="w-full bg-[#500000] text-white py-3 rounded-xl font-bold text-sm hover:bg-[#3a0000] transition-colors shadow-md hover:shadow-lg">{language === 'bn' ? "সাবস্ক্রাইব করুন" : "Subscribe"}</button>
                        </form>
                    </div>
                </div>

                <div className="rq-footer-recognition">
                    <Link to="/registered-company" className="rq-footer-profile-card">
                        <span className="rq-footer-profile-mark"><Building2 size={22} aria-hidden="true" /></span>
                        <span>
                            <strong>{language === 'bn' ? 'কোম্পানির তথ্য' : 'Company information'}</strong>
                            <small>{language === 'bn' ? 'নিবন্ধনের বিবরণ' : 'Registration details'}</small>
                        </span>
                    </Link>
                    <a href="https://clutch.co/profile/rizqara-tech" target="_blank" rel="noopener noreferrer" className="rq-footer-profile-card">
                        <span className="rq-footer-profile-mark"><img src="/clutch.png" width="900" height="500" alt="" loading="lazy" /></span>
                        <span>
                            <strong>{language === 'bn' ? 'Clutch প্রোফাইল' : 'Clutch profile'}</strong>
                            <small>{language === 'bn' ? 'Clutch-এ RizQara Tech দেখুন' : 'View RizQara Tech on Clutch'}</small>
                        </span>
                    </a>
                </div>
                <div className="rq-footer-capabilities" aria-label="Our expertise">
                    <span>{language === 'bn' ? 'আমাদের দক্ষতা' : 'OUR EXPERTISE'}</span>
                    <div>
                        <Link to="/estimate"><Briefcase size={19}/><span>{language === 'bn' ? 'প্রজেক্টের হিসাব' : 'Project estimator'}</span></Link>
                        <Link to="/services#software-web-development"><Code2 size={19}/><span>{language === 'bn' ? 'সফটওয়্যার ডেভেলপমেন্ট' : 'Software development'}</span></Link>
                        <Link to="/services#ai-automation"><Cpu size={19}/><span>{language === 'bn' ? 'AI ও অটোমেশন' : 'AI & automation'}</span></Link>
                        <Link to="/services#mobile-application-development"><Code2 size={19}/><span>{language === 'bn' ? 'মোবাইল অ্যাপ' : 'Mobile applications'}</span></Link>
                        <Link to="/services#uiux-creative-design"><Globe size={19}/><span>{language === 'bn' ? 'UI/UX ও ডিজাইন' : 'UI/UX & creative design'}</span></Link>
                    </div>
                </div>
                <div className="rq-footer-wordmark" aria-label="RizQara Tech trademark"><span className="rq-wordmark-text">RIZQARA TECH</span><sup>™</sup></div>
                <div className="rq-footer-bottom border-t border-gray-200 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
                    <p>© {new Date().getFullYear()} <span className="font-semibold text-gray-700">RizQara Tech</span>. All rights reserved.</p>
                    <div className="flex gap-6 mt-4 md:mt-0">
                        <button type="button" onClick={() => window.openCookieSettings?.()} className="cursor-pointer hover:text-[#500000] transition-colors">{language === 'bn' ? 'কুকি সেটিংস' : 'Cookie Settings'}</button>
                        <Link to="/privacy-policy" className="cursor-pointer hover:text-[#500000] transition-colors">{language === 'bn' ? 'গোপনীয়তা নীতি' : 'Privacy Policy'}</Link>
                        <Link to="/terms-of-service" className="cursor-pointer hover:text-[#500000] transition-colors">{language === 'bn' ? 'পরিষেবার শর্তাবলী' : 'Terms of Service'}</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};
const Home = () => {
    const navigate = useNavigate();
    const { projects, loading, language, t } = useData();
    const { hash } = useLocation();

    useEffect(() => {
        if (!loading && hash === '#why-choose-us') {
            document.getElementById('why-choose-us')?.scrollIntoView();
        }
    }, [hash, loading]);

    if (loading) {
        return <HomeSkeleton />;
    }

    const onNavigate = (page: string, identifier?: string) => {
        if (page === 'ServiceDetail' && identifier) navigate(`/services/${identifier}`);
        else if (page === 'ProjectDetail' && identifier) navigate(`/projects/${identifier}`);
        else if (page === 'FeatureDetail' && identifier) navigate(`/feature/${identifier}`);
        else if (page === 'BlogDetail' && identifier) navigate(`/blog/${identifier}`);
        else if (page === 'Services') navigate('/services');
        else if (page === 'Projects') navigate('/projects');
        else if (page === 'Blog') navigate('/blog');
        else if (page === 'Build') navigate('/build');
        else if (page === 'Admin') navigate('/admin');
        else if (page === 'Contact') navigate('/contact');
        else if (page === 'About') navigate('/about');
        else if (page === 'Team') navigate('/team');
        else if (page === 'Packages') navigate('/packages');
        else navigate(`/${page.toLowerCase()}`);
    };


    return (
        <div className="rq-home">

            {/* 1. HERO CAROUSEL */}
            <SEO
                title={siteSeo.home.title}
                description={siteSeo.home.description}
                canonical="https://www.rizqara.tech/"
            />
            <h1 className="sr-only">{siteSeo.home.h1}</h1>
                <HeroCarousel onNavigate={onNavigate} />

            {/* 2. BUILD PROJECT TEASER */}
            <ProjectPathfinder />




            {/* 3. CLIENTS WE'VE BUILT FOR */}
            <section data-rq-reveal className="rq-clients container mx-auto px-6" aria-labelledby="rq-clients-heading">
                <h2 id="rq-clients-heading" className="rq-clients-heading"><TwoTone text={language === 'bn' ? 'যেসব ব্যবসার জন্য আমরা কাজ করেছি' : "Some of the businesses we've built for"} /></h2>
                <div className="rq-clients-marquee">
                    {/* The second copy only makes the loop seamless, so it is hidden from screen readers and the keyboard. */}
                    {[false, true].map(copy => (
                        <ul className="rq-clients-row" key={String(copy)} aria-hidden={copy || undefined}>
                            {clients.map(client => (
                                <li key={client.name}>
                                    {client.url
                                        ? <a href={client.url} target="_blank" rel="noopener noreferrer" tabIndex={copy ? -1 : undefined}><ClientWordmark client={client} /></a>
                                        : <ClientWordmark client={client} />}
                                </li>
                            ))}
                        </ul>
                    ))}
                </div>
            </section>

            {/* 4. SERVICES, THEN PROJECTS, THEN CASE STUDIES */}
            <ServiceCategoryPreview />

            <ProjectShowcase preview />

            <ClientStories />

            <CaseStudyShowcase />

            {/* NEW: 3.7. OUR PROCESS */}
            <section data-rq-reveal className="rq-home-process">
                <div className="container mx-auto px-6">
                    <div className="rq-home-heading text-center max-w-3xl mx-auto">
                        <SectionTitle title={t('ourProcess')} subtitle={t('processSubtitle')} center />
                    </div>
                    <EngineeringExperience />
                    <div className="rq-home-card-grid">
                        {[
                            { 
                                step: '01', 
                                title: language==='bn'?'ডিফাইন এবং আর্কিটেক্ট':'Define & Architect', 
                                desc: language==='bn'?'লক্ষ্য নির্ধারণ করুন, সিস্টেম ম্যাপ করুন এবং স্কেলেবল কোডের ভিত্তি স্থাপন করুন।':'Define goals, map systems, and set the foundation for scalable code.' 
                            },
                            { 
                                step: '02', 
                                title: language==='bn'?'বিল্ড এবং ডেভেলপ':'Build & Develop', 
                                desc: language==='bn'?'নিখুঁত UI এবং শক্তিশালী API-এর সাথে পরিষ্কার, মডুলার কোড লিখুন।':'Write clean, modular code with seamless UI and robust APIs.' 
                            },
                            { 
                                step: '03', 
                                title: language==='bn'?'ডিপ্লয় এবং সাপোর্ট':'Deploy & Support', 
                                desc: language==='bn'?'প্রোডাক্ট দ্রুত এবং নির্ভরযোগ্য রাখতে ডিপ্লয়, মনিটর এবং অপ্টিমাইজ করুন।':'Deploy, monitor, and optimize to keep products fast and reliable.' 
                            },
                        ].map((item, idx) => (
                            <div key={idx} data-rq-tilt className="rq-process-card bg-[#500000] rounded-3xl p-8 md:p-10 relative overflow-hidden flex flex-col justify-end min-h-[360px] shadow-2xl hover:-translate-y-2 transition-transform duration-500 group">
                                <div style={{ fontSize: '12rem', lineHeight: 0.8 }} className="absolute -top-4 -left-4 font-black text-white opacity-10 group-hover:opacity-20 transition-opacity tracking-tighter select-none pointer-events-none">
                                    {item.step}
                                </div>
                                <div className="relative z-10 mt-auto pt-32">
                                    <h4 className="text-2xl font-bold text-white mb-4">{item.title}</h4>
                                    <p className="text-white/80 leading-relaxed text-sm md:text-base">{item.desc}</p>
                                </div>
                            </div>
                        ))}
                        
                    </div>

                    <div className="rq-process-booking">
                        <p>
                            {language === 'bn' ? 'বিশেষজ্ঞ কোড দিয়ে নির্ভরযোগ্য, ব্যবহারকারী-কেন্দ্রিক পণ্য তৈরি করুন।' : 'Build reliable, user-focused products with expert code.'}
                        </p>
                        <a href={bookingUrl} target="_blank" rel="noopener noreferrer" onClick={() => trackGrowth('booking_clicked')}>
                            {language === 'bn' ? 'কল বুক করুন' : 'Book a call'}
                        </a>
                    </div>
                </div>
            </section>

            {/* NEW: 3.6. TRUST & GUARANTEE */}
            <section data-rq-reveal className="container mx-auto px-6">
                <div className="rq-home-heading text-center max-w-3xl mx-auto">
                    <SectionTitle title={t('trustGuarantee')} subtitle={t('trustSubtitle')} center />
                </div>
                <div className="rq-home-card-grid">
                    <div data-rq-tilt className="rq-guarantee-card bg-white border border-gray-100 rounded-3xl p-8 hover:shadow-2xl transition-all duration-300 group hover:-translate-y-2">
                        <div className="w-16 h-16 bg-red-50 text-[#500000] rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <FileSignature size={32} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-4">{t('nda')}</h3>
                        <p className="text-gray-600 leading-relaxed">{t('ndaDesc')}</p>
                    </div>
                    <div data-rq-tilt className="rq-guarantee-card bg-white border border-gray-100 rounded-3xl p-8 hover:shadow-2xl transition-all duration-300 group hover:-translate-y-2">
                        <div className="w-16 h-16 bg-red-50 text-[#500000] rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <Scale size={32} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-4">{t('milestones')}</h3>
                        <p className="text-gray-600 leading-relaxed">{t('milestonesDesc')}</p>
                    </div>
                    <div data-rq-tilt className="rq-guarantee-card rq-dark-card bg-[#500000] rounded-3xl p-8 shadow-2xl transition-all duration-300 group hover:-translate-y-2 text-white">
                        <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <Code2 size={32} />
                        </div>
                        <h3 className="text-2xl font-bold mb-4">{t('customCode')}</h3>
                        <p className="text-white/80 leading-relaxed">{t('customCodeDesc')}</p>
                    </div>
                </div>
            </section>

            {/* 7. WHY RIZQARA (Redesigned) */}
            <section id="why-choose-us" data-rq-reveal className="container mx-auto px-6">
                <SectionTitle
                    title={language === 'bn' ? "কেন আমাদের নির্বাচন করবেন" : "Why Choose Us"}
                    subtitle={language === 'bn' ? "আমরা আপনার ব্যবসার জন্য সর্বোত্তম সমাধান প্রদান করি।" : "See how we plan, build, and support your software."}
                />
                <PremiumComparison />
            </section>

            <EditorialSection kind="videos" />
            <EditorialSection kind="blogs" />
            <InstagramUpdates preview />

            {/* 11. IMPACT (Stats) - Separated */}
            <section data-rq-reveal className="rq-home-impact bg-gradient-to-br from-white to-gray-50 relative overflow-hidden border border-gray-200 rounded-3xl">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] invert"></div>
                <div className="container mx-auto px-6 relative z-10">
                    <div className="text-center mb-16">
                        <h2 className="rq-title mb-4"><TwoTone text={language === 'bn' ? "আমাদের গ্লোবাল প্রভাব" : "Our Global Impact"} /></h2>
                        <p className="text-gray-600 max-w-2xl mx-auto">{language === 'bn' ? "মহাদেশ এবং শিল্প জুড়ে শ্রেষ্ঠত্ব প্রদান।" : "Delivering excellence across continents and industries."}</p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
                        <div data-rq-tilt className="rq-stat-card p-8 bg-white border border-gray-200 rounded-3xl shadow-lg hover:-translate-y-2 group transition-all duration-500">
                            <StatsCounter value={120 + projects.length} label={language === 'bn' ? "প্রকল্প বিতরণ" : "Projects Delivered"} />
                        </div>
                        <div data-rq-tilt className="rq-stat-card p-8 bg-white border border-gray-200 rounded-3xl shadow-lg hover:-translate-y-2 group transition-all duration-500">
                            <StatsCounter value={100} label={language === 'bn' ? "গ্রাহক সন্তুষ্টি" : "Client Satisfaction"} suffix="%" />
                        </div>
                        <div data-rq-tilt className="rq-stat-card p-8 bg-white border border-gray-200 rounded-3xl shadow-lg hover:-translate-y-2 group transition-all duration-500">
                            <StatsCounter value={10} label={language === 'bn' ? "দেশ সেবা করা হয়েছে" : "Countries Served"} suffix="+" />
                        </div>
                        <div data-rq-tilt className="rq-stat-card p-8 bg-white border border-gray-200 rounded-3xl shadow-lg hover:-translate-y-2 group transition-all duration-500">
                            <StatsCounter value={5} label={language === 'bn' ? "বছরের শ্রেষ্ঠত্ব" : "Years Excellence"} suffix="+" />
                        </div>
                    </div>
                </div>
            </section>

            <TechnologyExperience />

            {/* 12. Attributed testimonials: hidden until real, client-approved quotes are published */}
            <TestimonialSlider />

            {/* 13. FAQ SECTION */}
            <FAQSection />

            {/* 15. CONTACT + MAP (Real Map) */}
            <section data-rq-reveal className="container mx-auto px-6" id="contact-section">
                <ContactFormWithMap />
            </section>

            <NoticeBar />

        </div>
    );
};

// --- App Container ---

const AdminLogin = ({ setIsAuthenticated, sessionEnded }: { setIsAuthenticated: (val: boolean) => void; sessionEnded: boolean }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const { language } = useData();

    const [busy, setBusy] = useState(false);
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        try {
            await apiRequest('auth/login', { 
                method: 'POST', 
                headers: { 'Content-Type': 'application/json' }, 
                body: JSON.stringify({ email: email.trim(), password: password.trim() }) 
            });
            setPassword('');
            setIsAuthenticated(true);
            toast.success(language === 'bn' ? 'সফলভাবে সাইন ইন হয়েছে' : 'Signed in successfully');
        } catch (error) { toast.error(error instanceof Error ? error.message : 'Sign in failed'); }
        finally { setBusy(false); }
    };

    const isBangla = language === 'bn';

    return (
        <div className="admin-login" lang={isBangla ? 'bn' : 'en'}>
            <div className="admin-login__layout">
                <div className="admin-login__brand">
                    <div className="admin-login__wordmark">
                        <span className="admin-login__mark"><ShieldCheck size={21} aria-hidden="true" /></span>
                        RizQara Tech
                    </div>
                    <div className="admin-login__art" aria-hidden="true">
                        <span className="admin-login__orbit" />
                        <span className="admin-login__orbit" />
                        <span className="admin-login__orbit" />
                        <div className="admin-login__crest"><ShieldCheck size={66} strokeWidth={1} /></div>
                    </div>
                    <p className="admin-login__restricted">
                        <Lock size={15} aria-hidden="true" />
                        {isBangla ? 'শুধু অনুমোদিত কর্মীদের জন্য' : 'Authorized personnel only'}
                    </p>
                </div>

                <section className="admin-login__panel" aria-labelledby="admin-login-title">
                    <Link className="admin-login__back" to="/">
                        <ArrowLeft size={16} aria-hidden="true" />
                        {isBangla ? 'ওয়েবসাইটে ফিরে যান' : 'Back to website'}
                    </Link>

                    <div className="admin-login__content">
                        <header className="admin-login__header">
                            <h1 id="admin-login-title">{isBangla ? 'প্রশাসক সাইন ইন' : 'Admin sign-in'}</h1>
                            <p>{isBangla
                                ? 'আপনার প্রশাসক অ্যাকাউন্ট দিয়ে সাইন ইন করুন।'
                                : 'Sign in with your RizQara Tech admin account.'}</p>
                        </header>

                        {sessionEnded && <p className="admin-login__session" role="alert">{isBangla
                            ? 'অ্যাডমিন সেশনের মেয়াদ শেষ হয়েছে। আবার সাইন ইন করুন।'
                            : 'Your admin session ended. Sign in again to view reports and messages.'}</p>}
                        <form className="admin-login__form" onSubmit={handleLogin} aria-busy={busy}>
                            <div className="admin-login__field">
                                <label htmlFor="admin-email">{isBangla ? 'ইমেইল ঠিকানা' : 'Email address'}</label>
                                <div className="admin-login__input">
                                    <Mail size={18} aria-hidden="true" />
                                    <input id="admin-email" name="email" type="email" autoComplete="username"
                                        autoCapitalize="none" required value={email} onChange={(e) => setEmail(e.target.value)} />
                                </div>
                            </div>
                            <div className="admin-login__field">
                                <label htmlFor="admin-password">{isBangla ? 'পাসওয়ার্ড' : 'Password'}</label>
                                <div className="admin-login__input">
                                    <Lock size={18} aria-hidden="true" />
                                    <input id="admin-password" name="password" type={showPassword ? 'text' : 'password'}
                                        autoComplete="current-password" required value={password}
                                        onChange={(e) => setPassword(e.target.value)} />
                                    <button className="admin-login__visibility" type="button" aria-controls="admin-password"
                                        aria-label={showPassword
                                            ? (isBangla ? 'পাসওয়ার্ড লুকান' : 'Hide password')
                                            : (isBangla ? 'পাসওয়ার্ড দেখুন' : 'Show password')}
                                        onClick={() => setShowPassword(visible => !visible)}>
                                        {showPassword ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
                                    </button>
                                </div>
                            </div>
                            <button className="admin-login__submit" type="submit" disabled={busy}>
                                <span>{busy
                                    ? (isBangla ? 'যাচাই করা হচ্ছে…' : 'Verifying credentials…')
                                    : (isBangla ? 'সাইন ইন করুন' : 'Sign in')}</span>
                                {!busy && <ArrowRight size={19} aria-hidden="true" />}
                            </button>
                        </form>
                    </div>
                </section>
            </div>
        </div>
    );
};

const ServicesPage = ServiceCatalogPage;

const ProjectsPage = () => <ProjectShowcase intro={<ClientDelivery bookingUrl={bookingUrl} />} />;

const AmbientBackground = () => (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-white">
        {/* Maroon background effects removed as requested */}
    </div>
);

const MainContent = () => {
    const [buildConfig] = useState({
        type: 'Web App',
        feature: 'Standard',
        time: '1 Month'
    });
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [checkingSession, setCheckingSession] = useState(true);
    const [sessionEnded, setSessionEnded] = useState(false);
    const [sessionUnavailable, setSessionUnavailable] = useState(false);
    const [sessionAttempt, setSessionAttempt] = useState(0);
    const location = useLocation();
    const onAdminRoute = location.pathname === '/admin';
    useEffect(() => {
        if (!onAdminRoute) return;
        const check = new AbortController();
        const expireSession = () => {
            check.abort();
            setIsAuthenticated(false);
            setCheckingSession(false);
            setSessionEnded(true);
        };
        window.addEventListener(ADMIN_SESSION_ENDED, expireSession);
        setCheckingSession(true);
        setSessionUnavailable(false);
        apiRequest('auth/session', { signal: AbortSignal.any([check.signal, AbortSignal.timeout(12000)]) })
            .then(() => { if (!check.signal.aborted) setIsAuthenticated(true); })
            .catch(error => {
                if (check.signal.aborted) return;
                setIsAuthenticated(false);
                setSessionUnavailable(!(error instanceof ApiError && error.status === 401));
            })
            .finally(() => { if (!check.signal.aborted) setCheckingSession(false); });
        return () => {
            check.abort();
            window.removeEventListener(ADMIN_SESSION_ENDED, expireSession);
            setIsAuthenticated(false);
            setCheckingSession(true);
            setSessionEnded(false);
        };
    }, [onAdminRoute, sessionAttempt]);
    const navigate = useNavigate();
    const { t, language, loading, services } = useData();

    // Scroll to top on route change
    useLayoutEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }, [location.pathname]);

    // Helper for backward compatibility with components using onNavigate
    const onNavigate = (page: string, id?: string) => {
        if (page === 'ServiceDetail' && id) navigate(`/services/${id}`);
        else if (page === 'ProjectDetail' && id) navigate(`/projects/${id}`);
        else if (page === 'FeatureDetail' && id) navigate(`/feature/${id}`);
        else if (page === 'BlogDetail' && id) navigate(`/blog/${id}`);
        else if (page === 'Services' || page === 'services') navigate('/services');
        else if (page === 'Projects' || page === 'projects') navigate('/projects');
        else if (page === 'Packages' || page === 'packages') navigate('/packages');
        else if (page === 'Blog' || page === 'blog') navigate('/blog');
        else if (page === 'Build' || page === 'build') navigate('/build');
        else if (page === 'CaseStudies' || page === 'Case Studies' || page === 'caseStudies') navigate('/case-studies');
        else if (page === 'Gallery' || page === 'gallery') navigate('/gallery');
        else if (page === 'Careers' || page === 'careers') navigate('/careers');
        else if (page === 'Admin' || page === 'admin') navigate('/admin');
        else if (page === 'Contact' || page === 'contact') navigate('/contact');
        else if (page === 'About' || page === 'about') navigate('/about');
        else if (page === 'Home' || page === 'home') navigate('/');
        else navigate(`/${page.toLowerCase()}`);
    };

    const showNavbar = !location.pathname.startsWith('/admin');

    return (
        <div translate={showNavbar ? undefined : 'no'} className={`${showNavbar ? 'rq-premium' : 'notranslate'} min-h-screen bg-white text-gray-900 font-sans selection:bg-[#500000] selection:text-white overflow-x-hidden relative scroll-smooth`}>
            <VisitorTracker />
            <AmbientBackground />
            {showNavbar && <PremiumExperience />}

            <a className="rq-skip-link" href="#rq-main-content" onClick={event => {
                const main = document.getElementById('rq-main-content');
                if (main) { event.preventDefault(); main.focus(); main.scrollIntoView(); }
            }}>{language === 'bn' ? 'মূল কনটেন্টে যান' : 'Skip to main content'}</a>
            {showNavbar && <Navbar />}

            {location.pathname.startsWith('/admin') && <SEO title="Administrator sign in" description="Private administration area." noIndex />}
            {/* Content renders straight away from bundled data; a slim bar shows while live data loads. */}
            {showNavbar && loading && <div className="rq-top-progress" role="progressbar" aria-label={language === 'bn' ? 'লোড হচ্ছে' : 'Loading'} />}
            <main id="rq-main-content" tabIndex={-1} className={`relative z-10 ${location.pathname === '/' || location.pathname === '/admin' ? 'pt-0' : 'pt-24'}`}>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/vision-2030" element={<Vision2030Page />} />
                    <Route path="/ai-agent" element={<Suspense fallback={<div className="min-h-screen bg-white" />}><AgentLandingPage /></Suspense>} />
                    <Route path="/registered-company" element={<RegisteredCompanyPage />} />
                    {internationalPages.map(page => <Route key={page.path} path={page.path} element={<InternationalPage page={page} />} />)}

                    <Route path="/services" element={<>
                        <SEO
                            title="Software Development Services in Bangladesh | RizQara Tech"
                            description="AI agents, POS and inventory systems, websites, mobile apps, design and digital marketing. Explore every service from RizQara Tech."
                            canonical="https://www.rizqara.tech/services"
                        />
                        {loading && !services.length ? <ServicesSkeleton /> : <ServicesPage />}
                    </>} />
                    <Route path={restaurant.path} element={<RestaurantWebsiteService />} />
                    <Route path="/services/:id" element={<ServiceDetail />} />

                    <Route path="/projects" element={<>
                        <SEO
                            title="Selected Projects | RizQara Tech"
                            description="Explore selected mobile, web, and business software projects and independent design concepts from RizQara Tech."
                            canonical="https://www.rizqara.tech/projects"
                        />
                        {loading ? <ProjectsSkeleton /> : <ProjectsPage />}
                    </>} />
                    <Route path="/projects/:id" element={<ProjectDetail />} />

                    <Route path="/packages" element={<div className="container mx-auto px-6 pt-32 pb-32"><SectionTitle title={language === 'bn' ? "প্যাকেজসমূহ" : "Packages"} /><PricingDetailed onNavigate={onNavigate} /></div>} />
                    <Route path="/contact" element={
                        <div className="rq-contact-page pt-20 container mx-auto px-6">
                            <h1 className="sr-only">Contact RizQara Tech</h1>
                        <SEO
                                title="Contact Us | RizQara Tech - Software & AI Solutions"
                                description="Get in touch with RizQara Tech for custom software development, AI solutions, web apps, and digital transformation services in Bangladesh."
                                canonical="https://www.rizqara.tech/contact"
                            />
                            {loading ? (
                                <ContactSkeleton />
                            ) : (
                                <ContactFormWithMap />
                            )}
                        </div>
                    } />

                    <Route path="/about" element={<>
                        <SEO
                            title="About RizQara Tech | Software Company in Bangladesh"
                            description="Learn about RizQara Tech’s journey, mission, and vision to become a global software and AI company from Bangladesh."
                            canonical="https://www.rizqara.tech/about"
                        />
                        <div className="bg-white">
                            {loading ? (
                                <AboutSkeleton />
                            ) : (
                                <div className="">
                                     <AboutHero />
                                     {/* Founder Link Banner */}
                                     <div className="container mx-auto px-6 pt-32 pb-16 text-center max-w-4xl mb-16">
                                         <h3 className="text-3xl md:text-4xl font-black text-gray-900 mb-6 tracking-tight">Built by a Visionary</h3>
                                         <p className="text-xl text-gray-500 font-light mb-8 leading-relaxed">RizQara Tech wasn't just built on code; it was built on a singular vision to change a million lives. Discover the story, the struggle, and the relentless drive behind our founder.</p>
                                         <Link to="/founder" className="rq-about-founder-link">
                                             {language === 'bn' ? 'মোঃ মিজানুর রহমানের পরিচয়' : 'Meet Md Mizanur Rahman'} <span className="font-bold text-lg leading-none">&rarr;</span>
                                         </Link>
                                     </div>

                                    <JourneyRoadmap />
                                    <div className="mt-32">
                                        <SectionTitle title={t('meetOurTeam')} center />
                                        <TeamSection />
                                    </div>
                                </div>
                            )}
                        </div>
                    </>} />
                    <Route path="/founder" element={<FounderPage />} />
                    <Route path="/team" element={<TeamPage />} />
                    <Route path="/academy" element={<AcademyPage />} />
                    <Route path="/academy/courses/:courseId" element={<AcademyPage />} />
                    <Route path="/academy/responsive-web-sample" element={<AcademySample />} />
                    {teamRoster.map(({ slug }) => <Route key={slug} path={`/${slug}`} element={<TeamProfile key={slug} slug={slug} />} />)}
                    <Route path="/updates" element={<InstagramUpdates />} />
                    <Route path="/blog" element={<BlogPage />} />
                    <Route path="/blog/:id" element={<BlogDetail />} />
                    <Route path="/blog/top-software-companies-in-bangladesh" element={<Navigate to="/blog" replace />} />

                    <Route path="/careers" element={<>
                        <SEO
                            title="Careers | Join RizQara Tech | Software Jobs in Bangladesh"
                            description="Apply for software engineering, design, and marketing roles at RizQara Tech. Build the future with the best software company in Bangladesh."
                            canonical="https://www.rizqara.tech/careers"
                        />
                        <CareersPage />
                    </>} />

                    <Route path="/case-studies" element={<CaseStudiesPage />} />
                    <Route path="/case-studies/:id" element={<CaseStudyDetail />} />
                    <Route path="/videos" element={<VideosPage onNavigate={onNavigate} />} />
                    <Route path="/videos/:id" element={<VideoDetail />} />
                    <Route path="/estimate" element={<ProjectEstimator />} />
                    <Route path="/build" element={<BuildPage onNavigate={onNavigate} initialConfig={buildConfig} />} />
                    <Route path="/feature/:id" element={<FeatureDetailWrapper />} />
                    <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                    <Route path="/terms-of-service" element={<TermsOfService />} />
                    <Route path="/gallery" element={<>
                        <SEO 
                            title="Gallery | RizQara Tech Bangladesh" 
                            description="Explore our recent activities, team moments, and events in our gallery." 
                            canonical="https://www.rizqara.tech/gallery"
                        />
                        <GalleryPage />
                    </>} />

                    <Route path="/admin" element={
                        checkingSession ? <AdminBootSkeleton /> : sessionUnavailable ?
                            <div className="admin-login">
                                <div className="admin-login__session" role="alert">
                                    <p>{language === 'bn' ? 'অ্যাডমিন সেশন এখন যাচাই করা যাচ্ছে না।' : 'The admin session could not be verified right now.'}</p>
                                    <button className="admin-login__submit" type="button" onClick={() => setSessionAttempt(attempt => attempt + 1)}>
                                        {language === 'bn' ? 'আবার চেষ্টা করুন' : 'Try again'}
                                    </button>
                                </div>
                            </div> : isAuthenticated ?
                            <div className="bg-[#fcf9fa]">
                                <Suspense fallback={<AdminBootSkeleton />}><AdminDashboard onLogout={async () => {
                                    try {
                                        await apiRequest('auth/logout', { method: 'POST' });
                                        setIsAuthenticated(false);
                                        navigate('/', { replace: true });
                                    } catch { toast.error('Unable to sign out. Please try again.'); }
                                }} /></Suspense>
                            </div> :
                            <AdminLogin sessionEnded={sessionEnded} setIsAuthenticated={value => { setSessionEnded(false); setIsAuthenticated(value); }} />
                    } />

                    <Route path="*" element={<div className="container mx-auto p-12"><SEO title="Page not found" description="The requested page could not be found." /><h1 className="text-3xl font-bold">Page not found</h1><Link to="/">Return home</Link></div>} />
                </Routes>
            </main>

            {!location.pathname.startsWith('/admin') && <Footer />}

            {!location.pathname.startsWith('/admin') && <RizqAIBot />}
            {!location.pathname.startsWith('/admin') && <PromotionOverlay />}
            {!location.pathname.startsWith('/admin') && <CookieConsent />}
        </div>
    );
};

// Wrapper for FeatureDetail to use params
const FeatureDetailWrapper = () => {
    const { id } = useParams();
    if (!id) return <Navigate to="/" />;
    return <FeatureDetail id={id} />;
};

const App = () => {
    return (
        <MotionConfig reducedMotion="user"><Router>
            <DataProvider>
                <MainContent />
                <Toaster />
            </DataProvider>
        </Router></MotionConfig>
    );
};

export default App;