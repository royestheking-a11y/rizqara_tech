import { useEffect, useRef, useState } from 'react';
import { MessageSquare, Mic, MicOff, Phone, PhoneOff, Send } from 'lucide-react';
import { useDialog } from '../../utils/useDialog';
import { RizqiaFace } from './RizqiaFace';
import { VoiceLine, type EndReason, type VoiceSnapshot } from './voiceLine';
import '../../styles/voice-call.css';

const endings: Record<EndReason, [string, string]> = {
    you: ['Thank you for talking with us.', 'আমাদের সঙ্গে কথা বলার জন্য ধন্যবাদ।'],
    agent: ['Thank you for talking with us.', 'আমাদের সঙ্গে কথা বলার জন্য ধন্যবাদ।'],
    time: ['We reached the time limit for one call.', 'এক কলের সময়সীমা শেষ হয়েছে।'],
    quiet: ['The line was quiet, so the call ended.', 'কোনো শব্দ না পাওয়ায় কলটি শেষ হয়েছে।'],
    line: ['The line dropped. Call again or send a message.', 'লাইন কেটে গেছে। আবার কল করুন বা বার্তা পাঠান।'],
    busy: ['Rizqia is on other calls. Please send a message.', 'রিজকিয়া এখন অন্য কলে আছে। একটি বার্তা পাঠান।'],
    setup: ['Rizqia can’t take calls right now. Please send a message.', 'রিজকিয়া এখন কল নিতে পারছে না। একটি বার্তা পাঠান।'],
    browser: ['This browser can’t make the call. Try the newest Chrome, Safari or Edge.', 'এই ব্রাউজারে কল করা যাচ্ছে না। নতুন Chrome, Safari বা Edge ব্যবহার করুন।'],
    server: ['We couldn’t connect the call. Try again or send a message.', 'কল সংযোগ করা যায়নি। আবার চেষ্টা করুন বা বার্তা পাঠান।'],
};
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** Rizqia's call screen: a phone in the middle of the blurred page, or the whole screen on a real phone. */
export function CallScreen({ language, ready, onClose, onMessage }: {
    language: 'en' | 'bn'; ready: boolean; onClose: () => void; onMessage: () => void;
}) {
    const bn = language === 'bn';
    const [view, setView] = useState<VoiceSnapshot | null>(null);
    const [typing, setTyping] = useState(false);
    const [text, setText] = useState('');
    const line = useRef<VoiceLine | null>(null);
    const log = useRef<HTMLDivElement>(null);
    const face = useRef<HTMLDivElement>(null);
    const hangUp = () => line.current?.finish('you');
    const onCall = view?.state === 'calling' || view?.state === 'live';
    // Escape hangs up first; pressing it again closes the screen.
    const dialog = useDialog(true, () => { if (onCall) hangUp(); else onClose(); });

    useEffect(() => {
        const { overflow } = document.documentElement.style;
        document.documentElement.style.overflow = 'hidden';
        return () => { document.documentElement.style.overflow = overflow; line.current?.finish('you'); };
    }, []);
    useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [view?.lines]);
    useEffect(() => {
        if (!view?.talking) return;
        let frame = 0;
        const follow = () => {
            const mouth = line.current?.mouth();
            if (mouth && face.current) {
                face.current.style.setProperty('--open', mouth.open.toFixed(2));
                face.current.style.setProperty('--wide', mouth.wide.toFixed(2));
            }
            frame = requestAnimationFrame(follow);
        };
        follow();
        return () => cancelAnimationFrame(frame);
    }, [view?.talking]);

    const start = () => {
        const next: VoiceLine = new VoiceLine(language, snapshot => { if (line.current === next) setView(snapshot); });
        line.current = next;
        setTyping(false);
        next.start();
    };

    const live = view?.state === 'live';
    const showInput = live && (typing || !view.hasMic);
    const mood = !view ? 'ready' : view.state !== 'live' ? view.state : view.talking ? 'talking' : 'listening';
    const status = !view ? (ready ? (bn ? 'রিজকারা টেকের এআই সহকারী' : 'AI assistant at RizQara Tech') : (bn ? 'এখন কল নিতে পারছে না' : 'Not taking calls right now'))
        : view.state === 'calling' ? (bn ? 'কল করা হচ্ছে…' : 'Calling…')
        : view.state === 'ended' ? (view.seconds ? `${bn ? 'কল শেষ' : 'Call ended'} · ${clock(view.seconds)}` : (bn ? 'সংযোগ হয়নি' : 'Not connected'))
        : `${clock(view.seconds)} · ${view.talking ? (bn ? 'বলছে' : 'Speaking') : view.muted ? (bn ? 'আপনার মাইক বন্ধ' : 'You are muted')
            : view.hasMic ? (bn ? 'শুনছে' : 'Listening') : (bn ? 'নিচে আপনার প্রশ্ন লিখুন' : 'Type your question below')}`;
    const messageKey = (
        <button type="button" onClick={onMessage}><span><MessageSquare aria-hidden="true" /></span>{bn ? 'বার্তা' : 'Message'}</button>
    );

    return (
        <div className="rq-call" ref={dialog} role="dialog" aria-modal="true" aria-label={bn ? 'রিজকিয়ার সঙ্গে কল' : 'Call with Rizqia'} tabIndex={-1} data-state={mood}>
            <div className="rq-call-stage">
                <div className="rq-call-face" ref={face}><RizqiaFace /></div>
                <h2>{bn ? 'রিজকিয়া' : 'Rizqia'}</h2>
                <p className="rq-call-status" role="status">{status}</p>

                {!view ? (
                    <p className="rq-call-invite">{ready
                        ? (bn ? 'আপনার ব্যবসার কথা বলুন। কোন সফটওয়্যার আপনার কাজে লাগবে, রিজকিয়া বুঝিয়ে বলবে।' : 'Tell Rizqia about your business and she’ll explain which software fits. She speaks Bangla and English.')
                        : (bn ? 'একটি বার্তা পাঠান, অথবা আমাদের অফিসে কল করুন: +880 1343-042761' : 'Send a message, or call our office on +880 1343-042761.')}</p>
                ) : (
                    <div className="rq-call-lines" ref={log} tabIndex={0} role="log" aria-label={bn ? 'কথোপকথন' : 'What is being said'}>
                        {view.lines.map((entry, index) => <p key={index} className={`is-${entry.who}`}>{entry.text}</p>)}
                    </div>
                )}

                {showInput && (
                    <form className="rq-call-type" onSubmit={event => { event.preventDefault(); line.current?.type(text); setText(''); }}>
                        <input value={text} maxLength={500} onChange={event => setText(event.target.value)} autoFocus={typing}
                            aria-label={bn ? 'রিজকিয়াকে লিখুন' : 'Type to Rizqia'} placeholder={bn ? 'রিজকিয়াকে লিখুন' : 'Type to Rizqia'} />
                        <button type="submit" aria-label={bn ? 'পাঠান' : 'Send'} disabled={!text.trim()}><Send size={19} /></button>
                    </form>
                )}
                {view?.state === 'ended' && <p className="rq-call-ending">{endings[view.reason || 'you'][bn ? 1 : 0]}</p>}

                <div className="rq-call-keys">
                    {onCall ? <>
                        {view.hasMic && <button type="button" aria-pressed={view.muted} onClick={() => line.current?.toggleMute()}>
                            <span>{view.muted ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}</span>{view.muted ? (bn ? 'মাইক চালু' : 'Unmute') : (bn ? 'মাইক বন্ধ' : 'Mute')}
                        </button>}
                        <button type="button" className="is-hangup" onClick={hangUp}><span><PhoneOff aria-hidden="true" /></span>{bn ? 'কল কাটুন' : 'End call'}</button>
                        {view.hasMic && <button type="button" aria-pressed={typing} disabled={!live} onClick={() => setTyping(value => !value)}>
                            <span><MessageSquare aria-hidden="true" /></span>{bn ? 'বার্তা' : 'Message'}
                        </button>}
                    </> : <>
                        {messageKey}
                        {ready
                            ? <button type="button" className="is-call" onClick={start}><span><Phone aria-hidden="true" /></span>{view ? (bn ? 'আবার কল' : 'Call again') : (bn ? 'কল করুন' : 'Call')}</button>
                            : <a className="is-call" href="tel:+8801343042761"><span><Phone aria-hidden="true" /></span>{bn ? 'অফিসে কল' : 'Call office'}</a>}
                        <button type="button" className="is-hangup" onClick={onClose}><span><PhoneOff aria-hidden="true" /></span>{bn ? 'বন্ধ করুন' : 'Close'}</button>
                    </>}
                </div>
            </div>
        </div>
    );
}
