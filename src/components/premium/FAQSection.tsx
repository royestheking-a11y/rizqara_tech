import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, HelpCircle, MessageCircle, ChevronDown } from 'lucide-react';
import { useData } from '../../context/DataContext';

export const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const { language } = useData();

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const faqs = [
    {
      question: language === 'bn' ? "রিজকারা টেক কী ধরনের কাজ করে?" : "What does RizQara Tech build?",
      answer: language === 'bn' ? "আমরা ব্যবসার জন্য ওয়েবসাইট, ই-কমার্স স্টোর, মোবাইল অ্যাপ এবং কাস্টম সফটওয়্যার তৈরি করি, যেমন রেস্তোরাঁর পিওএস ও ইনভেন্টরি, স্কুল ও কোচিং সেন্টার ম্যানেজমেন্ট, এবং অফিস ম্যানেজমেন্ট সিস্টেম। আমরা এজেন্সিগুলোর জন্য হোয়াইট-লেবেল ডেভেলপমেন্টও করি।" : "We build websites, e-commerce stores, mobile apps and custom business software, such as restaurant POS and inventory, school and coaching centre management, and office management systems. We also do white-label development for agencies."
    },
    {
      question: language === 'bn' ? "একটি প্রজেক্টের খরচ কীভাবে ঠিক হয়?" : "How do you price a project?",
      answer: language === 'bn' ? "আপনার কী দরকার তা বুঝে প্রতিটি প্রজেক্টের কোটেশন দেওয়া হয়। আপনার লক্ষ্য ও বাজেট জানান, আমরা সেই অনুযায়ী প্রথম সংস্করণের পরামর্শ দেব। স্টার্টআপদের ক্ষেত্রে আমরা তাদের বাজেটের মধ্যে কাজ করার চেষ্টা করি।" : "Every project is quoted after we understand what you need. Tell us your goals and budget, and we'll suggest a first release that fits. With startups, we work to stay within the budget they have."
    },
    {
      question: language === 'bn' ? "লঞ্চের পর কি সাপোর্ট দেন?" : "Do you offer support after launch?",
      answer: language === 'bn' ? "হ্যাঁ। লঞ্চের পর আমরা বাগ ঠিক করি, সফটওয়্যার হালনাগাদ রাখি, আর ব্যবসার প্রয়োজন অনুযায়ী নতুন ফিচার যোগ করি। সাপোর্টের পরিধি প্রজেক্টের শুরুতেই ঠিক করা হয়।" : "Yes. After launch we fix bugs, keep the software up to date, and add new features as your business needs them. We agree on the scope of support at the start of the project."
    },
    {
      question: language === 'bn' ? "একটি কাস্টম প্রকল্পের জন্য সাধারণ সময়সীমা কত?" : "What is the typical timeline for a custom project?",
      answer: language === 'bn' ? "প্রকল্পের সময়সীমা জটিলতার উপর ভিত্তি করে পরিবর্তিত হয়। একটি সাধারণ ব্যবসায়িক ওয়েবসাইট সাধারণত ২-৪ সপ্তাহ নেয়, যখন জটিল ওয়েব অ্যাপ্লিকেশন বা মোবাইল অ্যাপ ৮-১২ সপ্তাহ নিতে পারে। আমরা আমাদের প্রাথমিক পরামর্শের সময় একটি বিস্তারিত রোডম্যাপ প্রদান করি।" : "Project timelines vary based on complexity. A standard business website typically takes 2-4 weeks, while complex web applications or mobile apps may take 8-12 weeks. We provide a detailed roadmap during our initial consultation."
    },
    {
      question: language === 'bn' ? "আপনারা কি আমাদের বর্তমান সিস্টেমের সঙ্গে নতুন সফটওয়্যার যুক্ত করতে পারেন?" : "Can you connect new software to the tools we already use?",
      answer: language === 'bn' ? "হ্যাঁ। আমরা পেমেন্ট গেটওয়ে, কুরিয়ার সার্ভিস, সিআরএম এবং অন্যান্য টুলের সঙ্গে নতুন সফটওয়্যার যুক্ত করি, যাতে কাজ এক জায়গা থেকে চলে।" : "Yes. We connect new software to payment gateways, courier services, CRMs and other tools, so the work runs from one place."
    },
    {
      question: language === 'bn' ? "আমাদের ডেটা কি নিরাপদ থাকবে?" : "How do you keep our data safe?",
      answer: language === 'bn' ? "আমরা নিরাপদ সাইন-ইন, কর্মীদের জন্য ভূমিকা অনুযায়ী প্রবেশাধিকার এবং সব জায়গায় এইচটিটিপিএস ব্যবহার করি। আপনার প্রজেক্টের জন্য ব্যাকআপ ও প্রবেশাধিকারের নিয়ম শুরুতেই আপনার সঙ্গে ঠিক করা হয়।" : "We use secure sign-in, role-based access for staff, and HTTPS throughout. Backups and access rules for your project are agreed with you at the start."
    }
  ];

  return (
    <section className="container mx-auto px-6 py-24 relative">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#500000] opacity-[0.02] rounded-full blur-3xl pointer-events-none -z-10 translate-x-1/2 -translate-y-1/2"></div>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">
        {/* Left Column: Header & Context */}
        <div className="lg:col-span-4 space-y-8">
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                <div className="flex items-center gap-2 text-[#500000] font-bold uppercase tracking-widest text-sm mb-4">
                    <span className="w-8 h-[2px] bg-[#500000]"></span>
                    <span>{language === 'bn' ? 'সাপোর্ট ও তথ্য' : 'Support & Info'}</span>
                </div>
                <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 leading-tight">
                    {language === 'bn' ? <>প্রায়শই <br/> জিজ্ঞাসিত <span className="text-[#500000]">প্রশ্নাবলী</span></> : <>Frequently <br/> Asked <span className="text-[#500000]">Questions</span></>}
                </h2>
                <p className="text-lg text-gray-600 leading-relaxed font-light">
                    {language === 'bn' ? 'আমাদের পরিষেবা, মূল্য এবং প্রযুক্তিগত সক্ষমতা সম্পর্কে আপনার যা জানা দরকার। আপনি যা খুঁজছেন তা খুঁজে পাচ্ছেন না?' : "Everything you need to know about our services, pricing, and technical capabilities. Can't find what you're looking for?"}
                </p>
            </motion.div>

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="rq-faq-support p-8 text-white rounded-3xl shadow-xl relative overflow-hidden group"
            >
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                    <MessageCircle size={120} />
                </div>
                <div className="relative z-10">
                    <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center mb-6">
                        <HelpCircle size={24} className="text-white" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">{language === 'bn' ? 'এখনও প্রশ্ন আছে?' : 'Still have questions?'}</h3>
                    <p className="text-white/80 mb-6 text-sm">{language === 'bn' ? 'আমাদের বিশেষজ্ঞ দল আপনার নির্দিষ্ট প্রশ্নের উত্তর দিতে প্রস্তুত।' : 'Our expert team is ready to help you with any specific inquiries.'}</p>
                    <button 
                        onClick={() => document.getElementById('contact-section')?.scrollIntoView({ behavior: 'smooth' })}
                        className="w-full py-3 bg-white text-[#500000] rounded-xl font-bold text-sm hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
                    >
                        {language === 'bn' ? 'যোগাযোগ সাপোর্ট' : 'Contact Support'} <ChevronDown className="rotate-[-90deg]" size={16}/>
                    </button>
                </div>
            </motion.div>
        </div>

        {/* Right Column: Accordion */}
        <div className="lg:col-span-8 space-y-4">
            {faqs.map((faq, index) => (
                <motion.div 
                    key={index}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className={`group rounded-2xl transition-all duration-300 ${openIndex === index ? 'bg-white shadow-xl border-l-4 border-l-[#500000]' : 'bg-gray-50 hover:bg-white hover:shadow-md border border-transparent'}`}
                >
                    <button 
                        onClick={() => toggleFAQ(index)}
                        className="w-full flex items-start justify-between p-6 text-left"
                    >
                        <span className={`text-lg font-bold pr-8 transition-colors ${openIndex === index ? 'text-[#500000]' : 'text-gray-800'}`}>
                            {faq.question}
                        </span>
                        <span className={`shrink-0 w-8 h-8 flex items-center justify-center rounded-full transition-all duration-300 ${openIndex === index ? 'bg-[#500000] text-white rotate-180' : 'bg-gray-200 text-gray-500 group-hover:bg-[#500000] group-hover:text-white'}`}>
                           {openIndex === index ? <Minus size={16} /> : <Plus size={16} />} 
                        </span>
                    </button>
                    <AnimatePresence>
                        {openIndex === index && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3 }}
                                className="overflow-hidden"
                            >
                                <div className="p-6 pt-0 text-gray-600 leading-relaxed font-light border-t border-gray-100 mt-2">
                                    {faq.answer}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            ))}
        </div>
      </div>
    </section>
  );
};
