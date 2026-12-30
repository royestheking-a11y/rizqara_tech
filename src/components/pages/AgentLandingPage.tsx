import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { prerendered } from '../../utils/prerendered';
import {
    ArrowRight, Check, MessageCircle, Instagram, Facebook, Globe2, ShieldCheck, Users,
    Sparkles, Mic, ImageIcon, Truck, PackageCheck, LineChart, Languages, Lock, Headphones, Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { SEO } from '../SEO';
import { useData } from '../../context/DataContext';
import { apiRequest } from '../../utils/api';
import '../../styles/agent-landing.css';

type Lang = 'en' | 'bn';
type Copy = Record<Lang, string>;
const pick = (c: Copy, l: Lang) => c[l];

const chat: { from: 'customer' | 'agent' | 'card' | 'note'; text: Copy }[] = [
    { from: 'customer', text: { en: 'Is this maroon kurti available in M? 📷', bn: 'এই মেরুন কুর্তিটা M সাইজে আছে? 📷' } },
    { from: 'agent', text: { en: 'Found it: "Maroon Zari Kurti" (RQ-118). Size M is in stock ✨', bn: 'পেয়েছি: "Maroon Zari Kurti" (RQ-118)। M সাইজ স্টকে আছে ✨' } },
    { from: 'card', text: { en: 'Maroon Zari Kurti · ৳1,850 · M, L in stock', bn: 'Maroon Zari Kurti · ৳১,৮৫০ · M, L স্টকে আছে' } },
    { from: 'customer', text: { en: '🎤 Voice note: name, phone, Dhanmondi address', bn: '🎤 ভয়েস নোট: নাম, ফোন, ধানমন্ডির ঠিকানা' } },
    { from: 'agent', text: { en: 'Order #R-2041 confirmed. Delivery ৳70. Receipt sent 🧾', bn: 'অর্ডার #R-2041 কনফার্ম। ডেলিভারি ৳৭০। রসিদ পাঠিয়েছি 🧾' } },
    { from: 'note', text: { en: 'COD Shield: courier history 96% delivered ✓', bn: 'COD Shield: কুরিয়ার হিস্ট্রি ৯৬% ডেলিভারড ✓' } },
];

const pillars = [
    { icon: Users, title: { en: 'AI + your team, together', bn: 'AI আর আপনার টিম, একসাথে' }, body: { en: 'Full autopilot, or co-pilot mode where AI drafts and your team approves. Complaints and refunds are routed to the right person with a reason and a timer.', bn: 'পুরো অটোপাইলট, অথবা কো-পাইলট মোড: AI লেখে, টিম অনুমোদন দেয়। অভিযোগ বা রিফান্ড কারণ আর টাইমারসহ সঠিক মানুষের কাছে যায়।' } },
    { icon: ShieldCheck, title: { en: 'Official WhatsApp only', bn: 'শুধু অফিসিয়াল WhatsApp' }, body: { en: 'Built on the WhatsApp Business Platform, not a QR hack. No ban risk, with buttons, catalogs and approved broadcasts.', bn: 'WhatsApp Business Platform-এ তৈরি, QR হ্যাক নয়। ব্যানের ঝুঁকি নেই; বাটন, ক্যাটালগ আর অনুমোদিত ব্রডকাস্ট।' } },
    { icon: PackageCheck, title: { en: 'COD Shield', bn: 'COD Shield' }, body: { en: 'Scores every cash-on-delivery order using courier history, flags fake or duplicate addresses, and confirms with the customer before you ship.', bn: 'কুরিয়ার হিস্ট্রি দেখে প্রতিটা COD অর্ডারের স্কোর, ভুয়া বা ডুপ্লিকেট ঠিকানা চিহ্নিত করে, পাঠানোর আগে গ্রাহকের সাথে কনফার্ম করে।' } },
    { icon: Globe2, title: { en: 'One customer, every channel', bn: 'এক গ্রাহক, সব চ্যানেল' }, body: { en: 'Messenger, Instagram, WhatsApp and web chat merge into one profile, so the agent remembers the whole relationship.', bn: 'Messenger, Instagram, WhatsApp আর ওয়েব চ্যাট মিলে একটাই প্রোফাইল, তাই এজেন্ট পুরো সম্পর্কটা মনে রাখে।' } },
    { icon: Sparkles, title: { en: 'Never invents a price', bn: 'দাম কখনো বানায় না' }, body: { en: 'Prices, stock and policies come only from your catalog. Every reply is checked against it before it is sent.', bn: 'দাম, স্টক আর নীতি আসে শুধু আপনার ক্যাটালগ থেকে। পাঠানোর আগে প্রতিটা উত্তর মিলিয়ে দেখা হয়।' } },
    { icon: LineChart, title: { en: 'Revenue you can see', bn: 'আয়টা চোখে দেখুন' }, body: { en: 'See how much the agent sold, by channel, post and campaign, plus the chats it recovered.', bn: 'এজেন্ট কত বিক্রি করল দেখুন: চ্যানেল, পোস্ট আর ক্যাম্পেইন অনুযায়ী, সাথে ফেরানো চ্যাটগুলো।' } },
];

const skills = [
    { icon: ImageIcon, label: { en: 'Finds products from photos', bn: 'ছবি দেখে প্রোডাক্ট চেনে' } },
    { icon: Mic, label: { en: 'Voice notes in and out', bn: 'ভয়েস নোট শোনে ও বলে' } },
    { icon: Languages, label: { en: 'Bangla · English · Banglish', bn: 'বাংলা · ইংরেজি · বাংলিশ' } },
    { icon: Truck, label: { en: 'Steadfast · Pathao · RedX', bn: 'Steadfast · Pathao · RedX' } },
    { icon: MessageCircle, label: { en: 'Comment → inbox replies', bn: 'কমেন্ট থেকে ইনবক্সে উত্তর' } },
    { icon: Lock, label: { en: 'Encrypted, role-based access', bn: 'এনক্রিপ্টেড, রোল-ভিত্তিক অ্যাক্সেস' } },
];

const steps = [
    { t: { en: 'Connect', bn: 'কানেক্ট' }, d: { en: 'Link your Facebook Page, Instagram and official WhatsApp number.', bn: 'Facebook পেজ, Instagram আর অফিসিয়াল WhatsApp নম্বর যুক্ত করুন।' } },
    { t: { en: 'Teach', bn: 'শেখান' }, d: { en: 'Import your catalog from CSV, WooCommerce or Shopify, and set delivery charges and policies.', bn: 'CSV, WooCommerce বা Shopify থেকে ক্যাটালগ আনুন; ডেলিভারি চার্জ আর নীতি ঠিক করুন।' } },
    { t: { en: 'Test', bn: 'টেস্ট' }, d: { en: 'Chat with your agent in a phone preview before customers see it.', bn: 'গ্রাহক দেখার আগে ফোন প্রিভিউতে নিজের এজেন্টের সাথে কথা বলুন।' } },
    { t: { en: 'Go live', bn: 'লাইভ' }, d: { en: 'The agent sells day and night, and your team steps in when needed.', bn: 'এজেন্ট রাত-দিন বিক্রি করে, দরকার হলে আপনার টিম আসে।' } },
];

const plans = [
    { name: { en: 'Starter', bn: 'স্টার্টার' }, tag: { en: 'Pay as you go', bn: 'যতটুকু ব্যবহার' }, points: [{ en: 'Prepaid AI credits, no monthly fee', bn: 'প্রিপেইড AI ক্রেডিট, মাসিক ফি নেই' }, { en: 'Messenger, Instagram, comments', bn: 'Messenger, Instagram, কমেন্ট' }, { en: 'Order book + courier updates', bn: 'অর্ডার খাতা + কুরিয়ার আপডেট' }] },
    { name: { en: 'Premium', bn: 'প্রিমিয়াম' }, tag: { en: 'Most chosen', bn: 'সবচেয়ে জনপ্রিয়' }, featured: true, points: [{ en: 'Everything in Starter', bn: 'স্টার্টারের সবকিছু' }, { en: 'Official WhatsApp + COD Shield', bn: 'অফিসিয়াল WhatsApp + COD Shield' }, { en: 'Unified profiles, revenue analytics', bn: 'একক প্রোফাইল, আয়ের অ্যানালিটিক্স' }, { en: 'Voice replies, team co-pilot', bn: 'ভয়েস রিপ্লাই, টিম কো-পাইলট' }] },
    { name: { en: 'Concierge', bn: 'কনসিয়ার্জ' }, tag: { en: 'Done for you', bn: 'আমরাই করে দিই' }, points: [{ en: 'Rizqara team sets up and trains it', bn: 'রিজকারা টিম সেটআপ ও ট্রেনিং করে' }, { en: 'Brand voice tuning, monthly reviews', bn: 'ব্র্যান্ড ভয়েস টিউনিং, মাসিক রিভিউ' }, { en: 'Custom integrations and white-label', bn: 'কাস্টম ইন্টিগ্রেশন ও হোয়াইট-লেবেল' }] },
];

const channelOptions = ['Messenger', 'Instagram', 'WhatsApp', 'Website', 'TikTok'];

const t = {
    seoTitle: { en: 'RizQara Agent: AI Sales Agent for Messenger, Instagram & WhatsApp', bn: 'RizQara Agent: Messenger, Instagram ও WhatsApp-এর AI সেলস এজেন্ট' },
    seoDesc: { en: 'A premium hybrid AI sales agent for Bangladeshi brands. It answers, finds products from photos, takes orders and protects against fake COD orders. Join the early-access waitlist.', bn: 'বাংলাদেশি ব্র্যান্ডের জন্য প্রিমিয়াম হাইব্রিড AI সেলস এজেন্ট: উত্তর দেয়, ছবি দেখে প্রোডাক্ট চেনে, অর্ডার নেয়, ভুয়া COD থেকে রক্ষা করে। আর্লি অ্যাক্সেস ওয়েটলিস্টে যোগ দিন।' },
    eyebrow: { en: 'RizQara Agent · Early access', bn: 'RizQara Agent · আর্লি অ্যাক্সেস' },
    h1a: { en: 'Your best salesperson', bn: 'আপনার সেরা সেলসপার্সন' },
    h1b: { en: 'never sleeps.', bn: 'কখনো ঘুমায় না।' },
    lead: { en: 'A premium hybrid AI agent for Messenger, Instagram and official WhatsApp. It answers in Bangla, recognises products from photos, takes orders, screens fake COD, and hands the hard chats to your team.', bn: 'Messenger, Instagram আর অফিসিয়াল WhatsApp-এর জন্য প্রিমিয়াম হাইব্রিড AI এজেন্ট: বাংলায় উত্তর দেয়, ছবি দেখে প্রোডাক্ট চেনে, অর্ডার নেয়, ভুয়া COD যাচাই করে, আর কঠিন চ্যাট আপনার টিমের হাতে দেয়।' },
    ctaPrimary: { en: 'Join the waitlist', bn: 'ওয়েটলিস্টে যোগ দিন' },
    ctaSecondary: { en: 'See how it works', bn: 'কীভাবে কাজ করে দেখুন' },
    founding: { en: 'Founding brands get priority onboarding and locked-in launch pricing.', bn: 'ফাউন্ডিং ব্র্যান্ডরা আগে অনবোর্ডিং আর লঞ্চের দাম স্থায়ীভাবে পাবেন।' },
    live: { en: 'Live demo · sample conversation', bn: 'লাইভ ডেমো · নমুনা কথোপকথন' },
    shop: { en: 'Maroon Atelier', bn: 'Maroon Atelier' },
    active: { en: 'Replies instantly', bn: 'সাথে সাথে উত্তর দেয়' },
    hybridEyebrow: { en: 'Why hybrid, why premium', bn: 'কেন হাইব্রিড, কেন প্রিমিয়াম' },
    hybridTitle: { en: 'More than a chatbot: a sales team that scales', bn: 'চ্যাটবটের চেয়ে বেশি: বাড়তে পারে এমন সেলস টিম' },
    hybridLead: { en: 'Every reply is grounded in your catalog, every risky order is checked, and your people stay in control.', bn: 'প্রতিটা উত্তর আপনার ক্যাটালগ থেকে, প্রতিটা ঝুঁকিপূর্ণ অর্ডার যাচাই করা, আর নিয়ন্ত্রণ থাকে আপনার মানুষের হাতে।' },
    howEyebrow: { en: 'Live in an afternoon', bn: 'এক বিকেলেই লাইভ' },
    howTitle: { en: 'Four steps from inbox to autopilot', bn: 'ইনবক্স থেকে অটোপাইলট, চার ধাপে' },
    plansEyebrow: { en: 'Plans at launch', bn: 'লঞ্চের সময়ের প্ল্যান' },
    plansTitle: { en: 'Start small, or let us run it for you', bn: 'ছোট থেকে শুরু, অথবা আমাদের হাতে ছেড়ে দিন' },
    plansNote: { en: 'Final pricing is announced at launch. Waitlist members are told first.', bn: 'চূড়ান্ত দাম লঞ্চে জানানো হবে। ওয়েটলিস্টের সদস্যরা আগে জানবেন।' },
    formEyebrow: { en: 'Early access', bn: 'আর্লি অ্যাক্সেস' },
    formTitle: { en: 'Reserve your brand’s spot', bn: 'আপনার ব্র্যান্ডের জায়গা নিশ্চিত করুন' },
    formLead: { en: 'We are onboarding a small group of founding brands first. Tell us about yours.', bn: 'প্রথমে অল্প কয়েকটি ফাউন্ডিং ব্র্যান্ড নিচ্ছি। আপনার ব্যবসা সম্পর্কে বলুন।' },
    name: { en: 'Your name', bn: 'আপনার নাম' },
    business: { en: 'Brand / business name', bn: 'ব্র্যান্ড / ব্যবসার নাম' },
    email: { en: 'Email', bn: 'ইমেইল' },
    phone: { en: 'Phone / WhatsApp', bn: 'ফোন / WhatsApp' },
    type: { en: 'Business type', bn: 'ব্যবসার ধরন' },
    volume: { en: 'Messages per day', bn: 'দিনে কত মেসেজ' },
    channels: { en: 'Channels you sell on', bn: 'কোথায় বিক্রি করেন' },
    submit: { en: 'Request early access', bn: 'আর্লি অ্যাক্সেস চাই' },
    sending: { en: 'Sending…', bn: 'পাঠানো হচ্ছে…' },
    privacy: { en: 'We only use this to contact you about RizQara Agent. No spam.', bn: 'শুধু RizQara Agent নিয়ে যোগাযোগের জন্য ব্যবহার করব। কোনো স্প্যাম নয়।' },
    doneTitle: { en: 'You’re on the list', bn: 'আপনি তালিকায় আছেন' },
    doneBody: { en: 'Thank you. Our team will contact you on WhatsApp or email to schedule your onboarding.', bn: 'ধন্যবাদ! অনবোর্ডিংয়ের সময় ঠিক করতে আমাদের টিম WhatsApp বা ইমেইলে যোগাযোগ করবে।' },
    errFields: { en: 'Please fill in your name, brand, a valid email and phone.', bn: 'নাম, ব্র্যান্ড, সঠিক ইমেইল আর ফোন দিন।' },
    errSend: { en: 'Could not send right now. Please try again or message us on WhatsApp.', bn: 'এখন পাঠানো গেল না। আবার চেষ্টা করুন বা WhatsApp-এ মেসেজ দিন।' },
};

const typeOptions: Copy[] = [
    { en: 'Fashion & lifestyle', bn: 'ফ্যাশন ও লাইফস্টাইল' },
    { en: 'Beauty & cosmetics', bn: 'বিউটি ও কসমেটিকস' },
    { en: 'Food & grocery', bn: 'খাবার ও গ্রোসারি' },
    { en: 'Electronics & gadgets', bn: 'ইলেকট্রনিক্স ও গ্যাজেট' },
    { en: 'Services & bookings', bn: 'সার্ভিস ও বুকিং' },
    { en: 'Other', bn: 'অন্যান্য' },
];
const volumeOptions = ['< 50', '50 – 200', '200 – 1,000', '1,000+'];

const ChatDemo: React.FC<{ lang: Lang }> = ({ lang }) => {
    const [shown, setShown] = useState(1);
    useEffect(() => {
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setShown(chat.length); return; }
        const id = window.setInterval(() => setShown(n => (n >= chat.length + 2 ? 1 : n + 1)), 1600);
        return () => window.clearInterval(id);
    }, []);
    return (
        <div className="rqa-phone" aria-label={pick(t.live, lang)}>
            <div className="rqa-phone-head">
                <span className="rqa-avatar">MA</span>
                <div><strong>{pick(t.shop, lang)}</strong><small><i />{pick(t.active, lang)}</small></div>
            </div>
            <div className="rqa-phone-body">
                {chat.slice(0, Math.min(shown, chat.length)).map((m, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className={`rqa-bubble is-${m.from}`}>
                        {m.from === 'card' && <span className="rqa-card-swatch" aria-hidden />}
                        <span>{pick(m.text, lang)}</span>
                    </motion.div>
                ))}
                {shown < chat.length && <div className="rqa-typing" aria-hidden><i /><i /><i /></div>}
            </div>
            <div className="rqa-phone-foot">{pick(t.live, lang)}</div>
        </div>
    );
};

const WaitlistForm: React.FC<{ lang: Lang }> = ({ lang }) => {
    const [form, setForm] = useState({ name: '', business: '', email: '', phone: '', type: typeOptions[0].en, volume: volumeOptions[1] });
    const [channels, setChannels] = useState<string[]>(['Messenger']);
    const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
    const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(f => ({ ...f, [k]: e.target.value }));
    const toggle = (c: string) => setChannels(cs => cs.includes(c) ? cs.filter(x => x !== c) : [...cs, c]);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        const valid = form.name.trim() && form.business.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) && form.phone.replace(/\D/g, '').length >= 8;
        if (!valid) { toast.error(pick(t.errFields, lang)); return; }
        setState('sending');
        try {
            await apiRequest('messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'Waitlist',
                    name: form.name.trim(),
                    email: form.email.trim(),
                    subject: `AI Agent Waitlist: ${form.business.trim()}`.slice(0, 300),
                    message: [
                        `Brand: ${form.business.trim()}`,
                        `Phone: ${form.phone.trim()}`,
                        `Business type: ${form.type}`,
                        `Messages per day: ${form.volume}`,
                        `Channels: ${channels.join(', ') || 'Not specified'}`,
                        `Language: ${lang}`,
                    ].join('\n'),
                }),
            });
            setState('done');
        } catch {
            setState('idle');
            toast.error(pick(t.errSend, lang));
        }
    };

    if (state === 'done') {
        return (
            <div className="rqa-form rqa-done" role="status">
                <span className="rqa-done-icon"><Check size={28} /></span>
                <h3>{pick(t.doneTitle, lang)}</h3>
                <p>{pick(t.doneBody, lang)}</p>
            </div>
        );
    }

    return (
        <form className="rqa-form" onSubmit={submit} noValidate>
            <div className="rqa-grid2">
                <label>{pick(t.name, lang)}<input value={form.name} onChange={set('name')} autoComplete="name" maxLength={120} required /></label>
                <label>{pick(t.business, lang)}<input value={form.business} onChange={set('business')} autoComplete="organization" maxLength={120} required /></label>
                <label>{pick(t.email, lang)}<input type="email" value={form.email} onChange={set('email')} autoComplete="email" maxLength={200} required /></label>
                <label>{pick(t.phone, lang)}<input type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" maxLength={30} placeholder="+880" required /></label>
                <label>{pick(t.type, lang)}
                    <select value={form.type} onChange={set('type')}>{typeOptions.map(o => <option key={o.en} value={o.en}>{pick(o, lang)}</option>)}</select>
                </label>
                <label>{pick(t.volume, lang)}
                    <select value={form.volume} onChange={set('volume')}>{volumeOptions.map(o => <option key={o}>{o}</option>)}</select>
                </label>
            </div>
            <fieldset>
                <legend>{pick(t.channels, lang)}</legend>
                <div className="rqa-chips">
                    {channelOptions.map(c => (
                        <button type="button" key={c} aria-pressed={channels.includes(c)} className={channels.includes(c) ? 'on' : ''} onClick={() => toggle(c)}>
                            {channels.includes(c) && <Check size={14} />}{c}
                        </button>
                    ))}
                </div>
            </fieldset>
            <button className="rqa-btn rqa-btn-primary rqa-submit" disabled={state === 'sending'}>
                {state === 'sending' ? <><Loader2 size={18} className="rqa-spin" />{pick(t.sending, lang)}</> : <>{pick(t.submit, lang)}<ArrowRight size={18} /></>}
            </button>
            <p className="rqa-fine">{pick(t.privacy, lang)}</p>
        </form>
    );
};

export const AgentLandingPage: React.FC = () => {
    const { language } = useData();
    const lang: Lang = language === 'bn' ? 'bn' : 'en';
    const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const fade = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-80px' }, transition: { duration: 0.6 } };

    return (
        <div className="rqa-root" lang={lang}>
            <SEO title={pick(t.seoTitle, lang)} description={pick(t.seoDesc, lang)} canonical="https://www.rizqara.tech/ai-agent"
                keywords="AI sales agent Bangladesh, Messenger chatbot, WhatsApp Business API, f-commerce automation, COD fraud, RizQara Agent" />

            <section className="rqa-hero">
                <div className="rqa-hero-glow" aria-hidden />
                <div className="rqa-wrap rqa-hero-grid">
                    <motion.div initial={!prerendered && { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
                        <nav className="rqa-crumbs" aria-label="Breadcrumb">
                            <Link to="/services">{lang === 'bn' ? 'সেবাসমূহ' : 'Services'}</Link><span>/</span>
                            <Link to="/services#ai-automation">{lang === 'bn' ? 'AI ও অটোমেশন' : 'AI & Automation'}</Link>
                        </nav>
                        <span className="rqa-eyebrow"><i />{pick(t.eyebrow, lang)}</span>
                        <h1>{pick(t.h1a, lang)} <em>{pick(t.h1b, lang)}</em></h1>
                        <p className="rqa-lead">{pick(t.lead, lang)}</p>
                        <div className="rqa-actions">
                            <button className="rqa-btn rqa-btn-primary" onClick={() => scrollTo('waitlist')}>{pick(t.ctaPrimary, lang)}<ArrowRight size={18} /></button>
                            <button className="rqa-btn rqa-btn-ghost" onClick={() => scrollTo('how')}>{pick(t.ctaSecondary, lang)}</button>
                        </div>
                        <ul className="rqa-channels" aria-label="Channels">
                            <li><Facebook size={16} />Messenger</li>
                            <li><Instagram size={16} />Instagram</li>
                            <li><MessageCircle size={16} />WhatsApp</li>
                            <li><Globe2 size={16} />Web chat</li>
                        </ul>
                        <p className="rqa-founding"><Sparkles size={14} />{pick(t.founding, lang)}</p>
                    </motion.div>
                    <motion.div initial={!prerendered && { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.15 }} className="rqa-hero-visual">
                        <ChatDemo lang={lang} />
                    </motion.div>
                </div>
                <div className="rqa-wrap">
                    <ul className="rqa-skills">
                        {skills.map(s => <li key={s.label.en}><s.icon size={18} />{pick(s.label, lang)}</li>)}
                    </ul>
                </div>
            </section>

            <section className="rqa-section">
                <div className="rqa-wrap">
                    <motion.header {...fade} className="rqa-head">
                        <span className="rqa-kicker">{pick(t.hybridEyebrow, lang)}</span>
                        <h2>{pick(t.hybridTitle, lang)}</h2>
                        <p>{pick(t.hybridLead, lang)}</p>
                    </motion.header>
                    <div className="rqa-pillars">
                        {pillars.map((p, i) => (
                            <motion.article key={p.title.en} {...fade} transition={{ duration: 0.5, delay: i * 0.06 }} className="rqa-pillar">
                                <span className="rqa-pillar-icon"><p.icon size={22} /></span>
                                <h3>{pick(p.title, lang)}</h3>
                                <p>{pick(p.body, lang)}</p>
                            </motion.article>
                        ))}
                    </div>
                </div>
            </section>

            <section id="how" className="rqa-section rqa-maroon">
                <div className="rqa-wrap">
                    <motion.header {...fade} className="rqa-head">
                        <span className="rqa-kicker">{pick(t.howEyebrow, lang)}</span>
                        <h2>{pick(t.howTitle, lang)}</h2>
                    </motion.header>
                    <ol className="rqa-steps">
                        {steps.map((s, i) => (
                            <motion.li key={s.t.en} {...fade} transition={{ duration: 0.5, delay: i * 0.08 }}>
                                <span className="rqa-step-n">0{i + 1}</span>
                                <h3>{pick(s.t, lang)}</h3>
                                <p>{pick(s.d, lang)}</p>
                            </motion.li>
                        ))}
                    </ol>
                </div>
            </section>

            <section className="rqa-section">
                <div className="rqa-wrap">
                    <motion.header {...fade} className="rqa-head">
                        <span className="rqa-kicker">{pick(t.plansEyebrow, lang)}</span>
                        <h2>{pick(t.plansTitle, lang)}</h2>
                    </motion.header>
                    <div className="rqa-plans">
                        {plans.map(p => (
                            <motion.article key={p.name.en} {...fade} className={`rqa-plan${p.featured ? ' is-featured' : ''}`}>
                                <span className="rqa-plan-tag">{pick(p.tag, lang)}</span>
                                <h3>{pick(p.name, lang)}</h3>
                                <ul>{p.points.map(pt => <li key={pt.en}><Check size={16} />{pick(pt, lang)}</li>)}</ul>
                            </motion.article>
                        ))}
                    </div>
                    <p className="rqa-note">{pick(t.plansNote, lang)}</p>
                </div>
            </section>

            <section id="waitlist" className="rqa-section rqa-waitlist">
                <div className="rqa-wrap rqa-waitlist-grid">
                    <motion.div {...fade}>
                        <span className="rqa-kicker">{pick(t.formEyebrow, lang)}</span>
                        <h2>{pick(t.formTitle, lang)}</h2>
                        <p className="rqa-lead">{pick(t.formLead, lang)}</p>
                        <ul className="rqa-perks">
                            <li><Headphones size={18} />{lang === 'bn' ? 'ব্যক্তিগত অনবোর্ডিং কল' : 'Personal onboarding call'}</li>
                            <li><Sparkles size={18} />{lang === 'bn' ? 'লঞ্চের দাম স্থায়ীভাবে' : 'Launch pricing, locked in'}</li>
                            <li><ShieldCheck size={18} />{lang === 'bn' ? 'অফিসিয়াল WhatsApp সেটআপে সাহায্য' : 'Help with official WhatsApp setup'}</li>
                        </ul>
                    </motion.div>
                    <motion.div {...fade}><WaitlistForm lang={lang} /></motion.div>
                </div>
            </section>
        </div>
    );
};

export default AgentLandingPage;
