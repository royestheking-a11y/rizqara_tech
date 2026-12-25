import { CalendarCheck, Check, FileSignature, KeyRound, Layers, Lock, PencilRuler } from 'lucide-react';
import { Link } from 'react-router-dom';
import commitments from '../../../shared/commitments.json';
import '../../styles/home-trust.css';

const icons: Record<string, typeof Lock> = { agreement: FileSignature, private: Lock, stages: Layers, custom: PencilRuler, handover: KeyRound, support: CalendarCheck };

/** What a client is promised, and what costs extra. The same text is in the page search engines read. */
export function Guarantee({ bn }: { bn: boolean }) {
    const lang = bn ? 'bn' : 'en';
    return (
        <>
            <ul className="rq-promises">
                {commitments.map(item => {
                    const Icon = icons[item.key];
                    return (
                        <li key={item.key} data-tone={item.tone}>
                            <span className="rq-promise-icon"><Icon aria-hidden="true" /></span>
                            <h3>{item.title[lang]}</h3>
                            <p>{item.text[lang]}</p>
                            <strong><Check aria-hidden="true" /> {item.proof[lang]}</strong>
                        </li>
                    );
                })}
            </ul>
            <div className="rq-plain-talk">
                <h3>{bn ? 'যা আগেই জেনে রাখা ভালো' : 'Good to know before you start'}</h3>
                <ul>
                    <li>{bn ? 'ফ্রি সময় শেষ হলে মেইনটেন্যান্সের খরচ আছে।' : 'After the free period, maintenance is paid.'}</li>
                    <li>{bn ? 'ঠিক করা কাজের বাইরে নতুন ফিচারে আলাদা খরচ, দাম আগে ঠিক হয়।' : 'New features outside the agreed work cost extra, and we settle the price first.'}</li>
                    <li>{bn ? 'টাকা ফেরতের নিয়ম প্রতিটা চুক্তিতে লেখা থাকে।' : 'Refund terms are written in each agreement.'}</li>
                </ul>
                <p><a href="/rizqara_refund_policy.pdf" target="_blank" rel="noopener">{bn ? 'ফেরত নীতি পড়ুন' : 'Read the refund policy'}</a><Link to="/contact">{bn ? 'প্রশ্ন করুন' : 'Ask us a question'}</Link></p>
            </div>
        </>
    );
}
