import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Globe, GraduationCap, MessageSquare, Palette, Phone, Smartphone, Store } from 'lucide-react';
import { TwoTone } from '../TwoTone';
import { RizqiaFace } from './RizqiaFace';
import { openRizqia } from './openRizqia';
import '../../styles/voice-call.css';
import '../../styles/ask-rizqia.css';

const topics = [
    { icon: Globe, label: 'Website', labelBn: 'ওয়েবসাইট', need: 'I need a website.', needBn: 'আমার একটা ওয়েবসাইট দরকার।', reply: 'Sure. What should visitors be able to do on it?', replyBn: 'অবশ্যই। সেখানে এসে মানুষ কী কী করতে পারবে?' },
    { icon: Smartphone, label: 'Mobile app', labelBn: 'মোবাইল অ্যাপ', need: 'I want a mobile app.', needBn: 'আমি একটা মোবাইল অ্যাপ চাই।', reply: 'Nice. Who is going to use it?', replyBn: 'দারুণ। অ্যাপটা কারা ব্যবহার করবে?' },
    { icon: Store, label: 'Shop software', labelBn: 'দোকানের সফটওয়্যার', need: 'I need software for my shop.', needBn: 'আমার দোকানের জন্য সফটওয়্যার দরকার।', reply: 'Got it. How do you keep track of stock today?', replyBn: 'বুঝেছি। এখন স্টকের হিসাব কীভাবে রাখেন?' },
    { icon: Bot, label: 'AI agent', labelBn: 'এআই এজেন্ট', need: 'I want an AI agent.', needBn: 'আমি একটা এআই এজেন্ট চাই।', reply: 'Good idea. Where do your customers message you?', replyBn: 'ভালো ভাবনা। গ্রাহকরা আপনাকে কোথায় মেসেজ দেন?' },
    { icon: Palette, label: 'Design & marketing', labelBn: 'ডিজাইন ও মার্কেটিং', need: 'I need design and marketing.', needBn: 'আমার ডিজাইন আর মার্কেটিং দরকার।', reply: 'Happy to help. What does your business do?', replyBn: 'নিশ্চয়ই। আপনার ব্যবসাটা কীসের?' },
    { icon: GraduationCap, label: 'Learn a skill', labelBn: 'নতুন দক্ষতা', need: 'I want to learn a new skill.', needBn: 'আমি নতুন একটা দক্ষতা শিখতে চাই।', reply: 'Great. Do you like coding, design or marketing?', replyBn: 'খুব ভালো। কোডিং, ডিজাইন না মার্কেটিং, কোনটা ভালো লাগে?', academy: true },
];

/** Right under the hero: visitors say what they want to Rizqia instead of reading through options. */
export function AskRizqia({ bn }: { bn: boolean }) {
    const [active, setActive] = useState(0);
    const topic = topics[active];
    return (
        <section className="rq-ask container mx-auto px-6 max-w-7xl" aria-labelledby="rq-ask-title">
            <div className="rq-ask-card">
                <div className="rq-ask-copy">
                    <h2 id="rq-ask-title"><TwoTone text={bn ? 'আপনি কী বানাতে চান?' : 'What would you like to achieve?'} /></h2>
                    <p>{bn ? 'রিজকিয়াকে বলুন, আমাদের এআই সহকারী। আপনার কথা শুনে সে বুঝিয়ে দেবে কোনটা আপনার দরকার।' : 'Tell Rizqia, our AI assistant. She listens, then explains what would work for you.'}</p>
                    <div className="rq-ask-topics" role="group" aria-label={bn ? 'কী নিয়ে কথা বলবেন' : 'What to talk about'}>
                        {topics.map(({ icon: Icon, label, labelBn }, index) => (
                            <button type="button" key={label} aria-pressed={index === active} onClick={() => setActive(index)}>
                                <span><Icon aria-hidden="true" /></span>{bn ? labelBn : label}
                            </button>
                        ))}
                    </div>
                    <div className="rq-ask-actions">
                        <button type="button" className="is-call" onClick={() => openRizqia({ mode: 'call', topic })}>
                            <Phone aria-hidden="true" />{bn ? 'রিজকিয়াকে কল করুন' : 'Call Rizqia'}
                        </button>
                        <button type="button" onClick={() => openRizqia({ mode: 'chat', topic })}>
                            <MessageSquare aria-hidden="true" />{bn ? 'লিখে জানান' : 'Send a message'}
                        </button>
                        {topic.academy && <Link to="/academy">{bn ? 'কোর্সগুলো দেখুন' : 'See the courses'}</Link>}
                    </div>
                </div>
                <div className="rq-ask-stage" aria-hidden="true">
                    <div className="rq-ask-face"><RizqiaFace /></div>
                    <div className="rq-ask-talk" key={active}>
                        <p className="is-visitor">{bn ? topic.needBn : topic.need}</p>
                        <p className="is-rizqia"><span className="rq-ask-dots"><i /><i /><i /></span><span>{bn ? topic.replyBn : topic.reply}</span></p>
                    </div>
                </div>
            </div>
        </section>
    );
}
