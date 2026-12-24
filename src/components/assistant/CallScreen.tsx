import { useEffect, useRef, useState } from 'react';
import { CalendarDays, MessageSquare, Mic, MicOff, Phone, PhoneOff, X } from 'lucide-react';
import { useDialog } from '../../utils/useDialog';
import { RizqiaFace } from './RizqiaFace';
import type { RizqiaTopic } from './openRizqia';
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
    browser: ['This browser can’t make the call. Open this page in Chrome, Safari or Edge.', 'এই ব্রাউজারে কল করা যাচ্ছে না। Chrome, Safari বা Edge দিয়ে পেজটি খুলুন।'],
    micBlocked: ['Your microphone is blocked, so Rizqia can’t hear you. Click the icon beside the web address, allow the microphone, then call again.', 'মাইক্রোফোন বন্ধ থাকায় রিজকিয়া আপনার কথা শুনতে পাচ্ছে না। ওয়েব ঠিকানার পাশের আইকনে ক্লিক করে মাইক্রোফোনের অনুমতি দিন, তারপর আবার কল করুন।'],
    micMissing: ['We couldn’t use a microphone. Connect one, close other apps that are using it, then call again.', 'মাইক্রোফোন পাওয়া যায়নি। মাইক্রোফোন যুক্ত করুন, অন্য অ্যাপে চালু থাকলে বন্ধ করুন, তারপর আবার কল করুন।'],
    server: ['We couldn’t connect the call. Try again or send a message.', 'কল সংযোগ করা যায়নি। আবার চেষ্টা করুন বা বার্তা পাঠান।'],
};
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

const WhatsAppIcon = () => (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2zm0 18.200a8.200 8.200 0 0 1-4.200-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.2-.4.7-1.300a.4.4 0 0 0 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.900 2.900 0 0 0-.9 2.200 5 5 0 0 0 1.100 2.700 11.500 11.500 0 0 0 4.400 3.900c1.600.7 2.300.8 3.100.6a2.600 2.600 0 0 0 1.700-1.200 2.100 2.100 0 0 0 .2-1.200c-.1-.1-.3-.2-.8-.4z" /></svg>
);

/** Rizqia's call screen: a phone in the middle of the blurred page, or the whole screen on a real phone. */
export function CallScreen({ language, ready, topic, onClose, onMessage }: {
    language: 'en' | 'bn'; ready: boolean; topic?: RizqiaTopic; onClose: () => void; onMessage: () => void;
}) {
    const bn = language === 'bn';
    const [view, setView] = useState<VoiceSnapshot | null>(null);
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
    useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [view?.lines, view?.links]);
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
        const next: VoiceLine = new VoiceLine(language, snapshot => { if (line.current === next) setView(snapshot); }, topic?.need);
        line.current = next;
        next.start();
    };

    const mood = !view ? 'ready' : view.state !== 'live' ? view.state : view.talking ? 'talking' : 'listening';
    const status = !view ? (ready ? (bn ? 'রিজকারা টেকের এআই সহকারী' : 'AI assistant at RizQara Tech') : (bn ? 'এখন কল নিতে পারছে না' : 'Not taking calls right now'))
        : view.state === 'calling' ? (view.asking ? (bn ? 'মাইক্রোফোনের অনুমতি দিন' : 'Allow your microphone') : (bn ? 'কল করা হচ্ছে…' : 'Calling…'))
        : view.state === 'ended' ? (view.seconds ? `${bn ? 'কল শেষ' : 'Call ended'} · ${clock(view.seconds)}` : (bn ? 'সংযোগ হয়নি' : 'Not connected'))
        : `${clock(view.seconds)} · ${view.talking ? (bn ? 'বলছে' : 'Speaking') : view.muted ? (bn ? 'আপনার মাইক বন্ধ' : 'You are muted')
            : view.unheard ? (bn ? 'আপনার কথা শোনা যাচ্ছে না, মাইক দেখুন' : 'Can’t hear you, check your mic') : (bn ? 'শুনছে' : 'Listening')}`;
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

                {view?.state === 'ended' && <p className="rq-call-ending">{endings[view.reason || 'you'][bn ? 1 : 0]}</p>}

                {view && view.links.length > 0 && (
                    <div className="rq-call-links">
                        {view.links.includes('booking') && <a href="https://cal.com/rizqara-tech-a8z6yt" target="_blank" rel="noopener noreferrer" onClick={hangUp}>
                            <CalendarDays aria-hidden="true" />{bn ? 'মিটিং ঠিক করুন' : 'Schedule a call'}
                        </a>}
                        {view.links.includes('whatsapp') && <a className="is-whatsapp" href="https://wa.me/8801343042761" target="_blank" rel="noopener noreferrer" onClick={hangUp}>
                            <WhatsAppIcon />WhatsApp
                        </a>}
                    </div>
                )}

                <div className="rq-call-keys">
                    {onCall ? <>
                        <button type="button" aria-pressed={view.muted} onClick={() => line.current?.toggleMute()}>
                            <span>{view.muted ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}</span>{view.muted ? (bn ? 'আনমিউট' : 'Unmute') : (bn ? 'মিউট' : 'Mute')}
                        </button>
                        <button type="button" className="is-hangup" onClick={hangUp}><span><PhoneOff aria-hidden="true" /></span>{bn ? 'কল কাটুন' : 'End call'}</button>
                        <button type="button" className="is-small" onClick={() => { hangUp(); onMessage(); }}><span><MessageSquare aria-hidden="true" /></span>{bn ? 'বার্তা' : 'Message'}</button>
                    </> : <>
                        {messageKey}
                        {ready
                            ? <button type="button" className="is-call" onClick={start}><span><Phone aria-hidden="true" /></span>{view ? (bn ? 'আবার কল' : 'Call again') : (bn ? 'কল করুন' : 'Call')}</button>
                            : <a className="is-call" href="tel:+8801343042761"><span><Phone aria-hidden="true" /></span>{bn ? 'অফিসে কল' : 'Call office'}</a>}
                        <button type="button" className={view ? undefined : 'is-hangup'} onClick={onClose}><span>{view ? <X aria-hidden="true" /> : <PhoneOff aria-hidden="true" />}</span>{bn ? 'বন্ধ করুন' : 'Close'}</button>
                    </>}
                </div>
            </div>
        </div>
    );
}
