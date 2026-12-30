import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CircleCheck, Eye, EyeOff } from 'lucide-react';
import { useData } from '../../context/DataContext';
import registration from '../../../shared/company-registration.json';

/** The numbers themselves are nowhere on the website. Whoever needs them leaves their details, and the team sends them by email. */
export function RegistryNumbers({ bn }: { bn: boolean }) {
    const { addMessage } = useData();
    const [open, setOpen] = useState(false);
    const [state, setState] = useState<'' | 'sending' | 'sent' | 'failed'>('');
    const area = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (open) area.current?.querySelector<HTMLElement>(state === 'sent' ? '[role=status]' : 'input')?.focus();
    }, [open, state === 'sent']);

    const send = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const read = (name: string) => String(data.get(name) || '').trim();
        setState('sending');
        try {
            await addMessage({ type: 'Registration', name: read('name'), email: read('email'), subject: 'Asked to see our BIN and e-TIN', message: `Phone: ${read('phone')}\nPlease email them the BIN (VAT) and e-TIN details.` });
            setState('sent');
        } catch { setState('failed'); }
    };

    const numbers = [
        { name: bn ? 'বিআইএন, ভ্যাট নিবন্ধন নম্বর' : 'BIN, VAT registration number', note: bn ? `ইস্যু ${registration.issued.bn}, কার্যকর ${registration.effective.bn}` : `Issued ${registration.issued.en}, effective ${registration.effective.en}` },
        { name: bn ? 'ই-টিআইএন, কর শনাক্তকরণ নম্বর' : 'e-TIN, taxpayer identification number', note: '' },
    ];
    return <div className="rq-registry-private">
        <dl className="rq-registry-numbers">
            {numbers.map(item => <div key={item.name}>
                <dt>{item.name}</dt>
                <dd>
                    <span aria-hidden="true">•••• •••• ••••</span>
                    <span className="sr-only">{bn ? 'লুকানো আছে' : 'Hidden'}</span>
                    <button type="button" aria-expanded={open} aria-controls="registry-request" aria-label={open ? (bn ? 'ফর্ম বন্ধ করুন' : 'Close the form') : (bn ? `দেখতে চাই: ${item.name}` : `Ask to see: ${item.name}`)} onClick={() => setOpen(!open)}>
                        {open ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
                    </button>
                </dd>
                {item.note && <dd className="rq-registry-note">{item.note}</dd>}
            </div>)}
        </dl>
        <div id="registry-request" ref={area} hidden={!open}>
            {state === 'sent'
                ? <div className="rq-registry-done" role="status" tabIndex={-1}><CircleCheck size={26} aria-hidden="true" /><p>{bn ? 'ধন্যবাদ। অতি শীঘ্রই আমাদের বিস্তারিত তথ্য নিয়ে আপনার সঙ্গে যোগাযোগ করা হবে।' : 'Thank you. We will contact you very soon with our details.'}</p></div>
                : <form onSubmit={send}>
                    <p>{bn ? 'নিরাপত্তার জন্য নম্বরগুলো এখানে দেখানো হয় না। আপনার তথ্য দিন, আমরা ইমেইলে পাঠিয়ে দেব।' : 'To keep these numbers safe, we do not show them here. Leave your details and we will email them to you.'}</p>
                    <label>{bn ? 'নাম' : 'Name'}<input name="name" autoComplete="name" required maxLength={120} pattern=".*\S.*" /></label>
                    <label>{bn ? 'ইমেইল' : 'Email address'}<input name="email" type="email" autoComplete="email" required maxLength={300} pattern="[^\s@]+@[^\s@]+\.[^\s@]+" /></label>
                    <label>{bn ? 'ফোন নম্বর' : 'Phone number'}<input name="phone" type="tel" autoComplete="tel" required maxLength={40} pattern="[+\(\)\-\s]*([0-9০-৯][+\(\)\-\s]*){6,}" /></label>
                    <button type="submit" disabled={state === 'sending'}>{state === 'sending' ? (bn ? 'পাঠানো হচ্ছে' : 'Sending') : (bn ? 'পাঠান' : 'Send')}</button>
                    {state === 'failed' && <p role="alert">{bn ? 'পাঠানো যায়নি। একটু পর আবার চেষ্টা করুন, অথবা rizqaratech@gmail.com ঠিকানায় লিখুন।' : 'This could not be sent. Try again in a moment, or write to rizqaratech@gmail.com.'}</p>}
                </form>}
        </div>
    </div>;
}
