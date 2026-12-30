import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Play } from 'lucide-react';
import { AdminInput, AdminSelect, AdminTextArea } from '../AdminComponents';
import { dhakaToday } from '../../utils/offers';
import { scenes, type Greeting, type Scene } from '../../utils/greetings';
import { GreetingCard } from '../greetings/GreetingCard';
import GreetingShow from '../greetings/GreetingShow';
import '../../styles/offers.css';

const day = (value: string, bn: boolean) => new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(value));

/** Plays the greeting the way a visitor sees it. */
function PlayButton({ greeting, bn }: { greeting: Greeting; bn: boolean }) {
    const [playing, setPlaying] = useState(false);
    return <>
        <button type="button" className="rq-greet-play" onClick={() => setPlaying(true)}><Play size={14} aria-hidden="true" /> {bn ? 'চালিয়ে দেখুন' : 'Play it'}</button>
        {playing && createPortal(<GreetingShow preview greeting={greeting} bn={bn} onDone={() => setPlaying(false)} />, document.body)}
    </>;
}

export function GreetingRow({ greeting, bn }: { greeting: Greeting; bn: boolean }) {
    const today = dhakaToday();
    const state = !greeting.isActive ? 'off' : greeting.endsOn < today ? 'ended' : greeting.startsOn > today ? 'waiting' : 'live';
    const words = bn ? { off: 'বন্ধ', ended: 'সময় শেষ', waiting: 'সময় হলে নিজে চালু হবে', live: 'এখন দেখাচ্ছে' } : { off: 'Off', ended: 'Over', waiting: 'Starts by itself', live: 'Showing now' };
    return (
        <div className="rq-offer-row">
            <div><h3>{(bn && greeting.title_bn) || greeting.title}</h3><b data-state={state}>{words[state]}</b></div>
            <div><span>{day(greeting.startsOn, bn)}{greeting.endsOn !== greeting.startsOn && ` – ${day(greeting.endsOn, bn)}`}</span></div>
            <div><PlayButton greeting={greeting} bn={bn} /></div>
        </div>
    );
}

const texts = ['title', 'title_bn', 'message', 'message_bn'] as const;

export function GreetingFields({ greeting, bn }: { greeting: Greeting | null; bn: boolean }) {
    const [draft, setDraft] = useState<Greeting>(greeting || { id: 'new', scene: 'new-year', ...scenes['new-year'].words, startsOn: '', endsOn: '', seconds: 8 });
    const root = useRef<HTMLDivElement>(null);
    const read = () => {
        const form = root.current?.closest('form');
        if (!form) return;
        const data = Object.fromEntries(new FormData(form)) as unknown as Greeting;
        setDraft(current => ({ ...current, ...data, id: current.id, seconds: Number(data.seconds) }));
    };
    // A new design brings its own words, unless the admin has already written something.
    const choose = (scene: Scene) => {
        for (const name of texts) {
            const field = root.current?.querySelector<HTMLInputElement>(`[name=${name}]`);
            if (field && (!field.value.trim() || Object.values(scenes).some(item => item.words[name] === field.value))) field.value = scenes[scene].words[name] || '';
        }
        read();
    };
    return (
        <div className="rq-offer-form rq-greet-form" ref={root} onInput={read}>
            <div>
                <fieldset className="rq-greet-scenes">
                    <legend>{bn ? 'ডিজাইন' : 'Design'}</legend>
                    <div>{(Object.keys(scenes) as Scene[]).map(scene => <label key={scene}><input type="radio" name="scene" value={scene} defaultChecked={draft.scene === scene} onChange={() => choose(scene)} /><span>{bn ? scenes[scene].bn : scenes[scene].en}</span></label>)}</div>
                </fieldset>
                <div className="rq-offer-pair">
                    <AdminInput name="title" label={bn ? 'শুভেচ্ছা (ইংরেজি)' : 'Greeting'} defaultValue={draft.title} maxLength={80} required />
                    <AdminInput name="title_bn" label={bn ? 'শুভেচ্ছা (বাংলা)' : 'Greeting (Bengali)'} defaultValue={draft.title_bn} maxLength={80} />
                    <AdminTextArea name="message" label={bn ? 'ছোট বার্তা (ইংরেজি)' : 'Short message'} defaultValue={draft.message} maxLength={160} rows={3} />
                    <AdminTextArea name="message_bn" label={bn ? 'ছোট বার্তা (বাংলা)' : 'Short message (Bengali)'} defaultValue={draft.message_bn} maxLength={160} rows={3} />
                    <AdminInput name="startsOn" type="date" label={bn ? 'প্রথম দিন' : 'First day'} defaultValue={draft.startsOn} required />
                    <AdminInput name="endsOn" type="date" label={bn ? 'শেষ দিন' : 'Last day'} defaultValue={draft.endsOn} required />
                    <AdminInput name="highlight" label={bn ? 'বড় সংখ্যা, যেমন 2027 (না দিলেও চলবে)' : 'Large number, such as 2027 (optional)'} defaultValue={draft.highlight} maxLength={4} pattern="[0-9]*" inputMode="numeric" />
                    <AdminSelect name="seconds" label={bn ? 'কতক্ষণ থাকবে' : 'How long it stays'} defaultValue={String(draft.seconds || 8)}>{[5, 8, 10, 15].map(value => <option key={value} value={value}>{bn ? `${value.toLocaleString('bn-BD')} সেকেন্ড` : `${value} seconds`}</option>)}</AdminSelect>
                </div>
                <label className="rq-offer-check"><input type="checkbox" name="isActive" defaultChecked={greeting ? greeting.isActive : true} />
                    <span>{bn ? 'চালু' : 'Switched on'}<small>{bn ? 'প্রথম দিনে নিজে থেকে শুরু হবে, শেষ দিনের পর নিজে থেকেই সরে যাবে। একজন দিনে একবারই দেখবে।' : 'It starts on the first day and stops after the last day by itself. Each visitor sees it once a day.'}</small></span></label>
            </div>
            <div className="rq-offer-look">
                <span>{bn ? 'সাইটে যেমন দেখাবে' : 'How it will look'}</span>
                <div className="rq-greet-mini"><GreetingCard key={draft.scene} greeting={draft} bn={bn} /></div>
                <PlayButton greeting={draft} bn={bn} />
            </div>
        </div>
    );
}
