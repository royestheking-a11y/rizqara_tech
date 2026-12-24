import { apiRequest, ApiError } from '../../utils/api';

export type EndReason = 'you' | 'agent' | 'time' | 'quiet' | 'line' | 'busy' | 'setup' | 'browser' | 'server' | 'micBlocked' | 'micMissing';
export type VoiceSnapshot = {
    state: 'calling' | 'live' | 'ended';
    lines: { who: 'caller' | 'agent'; text: string }[];
    seconds: number;
    talking: boolean;
    muted: boolean;
    asking: boolean; // waiting for the visitor to allow the microphone
    unheard: boolean; // the microphone is on but gives no sound at all
    links: ('whatsapp' | 'booking')[]; // buttons Rizqia has put on the screen
    reason?: EndReason;
};

const SOCKET = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=';
const DETAILS = ['name', 'phone', 'whatsapp', 'email', 'need', 'best_time', 'meeting', 'may_contact'];
const post = (step: string, body: object, last = false) => apiRequest(`voice/${step}`, {
    method: 'POST', keepalive: last, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});
const pack = (buffer: ArrayBuffer) => {
    let text = '';
    for (const byte of new Uint8Array(buffer)) text += String.fromCharCode(byte);
    return btoa(text);
};

/** One call: the microphone, the assistant's voice and live captions. */
export class VoiceLine {
    private view: VoiceSnapshot = { state: 'calling', lines: [], seconds: 0, talking: false, muted: false, asking: true, unheard: false, links: [] };
    private context?: AudioContext;
    private output?: GainNode;
    private meter?: AnalyserNode;
    private lips = { open: 0, wide: 0.5 };
    private ring?: GainNode;
    private mic: MediaStream | null = null;
    private socket?: WebSocket;
    private playing = new Set<AudioBufferSourceNode>();
    private nextSound = 0;
    private details: Record<string, string> = {};
    private pass?: { call: string; secret: string; minutes: number; greeting?: string };
    private agentTurn: VoiceSnapshot['lines'][number] | null = null;
    private timers: ReturnType<typeof setInterval>[] = [];
    private began = 0;
    private quiet = 0;
    private nudged = false;
    private warned = false;
    private lastSound = 0;
    private hangingUp = false;
    private closed = false;

    constructor(private language: 'en' | 'bn', private onChange: (view: VoiceSnapshot) => void, private need?: string) {}

    // Call this straight from a click: phones only allow sound that a tap started.
    start() {
        addEventListener('pagehide', this.leave);
        this.publish();
        this.connect().catch(error => this.finish(
            error instanceof ApiError ? (error.status === 429 || error.message === 'busy' ? 'busy' : error.message === 'setup' ? 'setup' : 'server')
                : ['browser', 'micBlocked', 'micMissing'].includes(error.message) ? error.message as EndReason : 'server'));
    }

    /** How the mouth should look right now: loudness opens it, and sharper sounds such as "ee" widen it. */
    mouth() {
        if (!this.meter || !this.context) return this.lips;
        const wave = new Uint8Array(this.meter.fftSize), tones = new Uint8Array(this.meter.frequencyBinCount);
        this.meter.getByteTimeDomainData(wave);
        this.meter.getByteFrequencyData(tones);
        const loudness = Math.min(1, Math.sqrt(wave.reduce((sum, value) => sum + (value - 128) ** 2, 0) / wave.length) / 24);
        const hertz = this.context.sampleRate / this.meter.fftSize;
        const band = (from: number, to: number) => {
            const part = tones.slice(Math.round(from / hertz), Math.round(to / hertz));
            return part.reduce((sum, value) => sum + value, 0) / (part.length || 1);
        };
        const low = band(250, 900), high = band(1600, 3600);
        const width = low + high > 8 ? Math.min(1, high / (low + high) * 1.6) : 0.5;
        this.lips.open += (loudness - this.lips.open) * 0.55;
        this.lips.wide += (width - this.lips.wide) * 0.3;
        return this.lips;
    }

    toggleMute() {
        this.view.muted = !this.view.muted;
        this.mic?.getAudioTracks().forEach(track => { track.enabled = !this.view.muted; });
        this.publish();
    }

    finish = (reason: EndReason) => {
        if (this.closed) return;
        this.closed = true;
        removeEventListener('pagehide', this.leave);
        this.timers.forEach(clearInterval);
        this.silence();
        this.mic?.getTracks().forEach(track => track.stop());
        this.socket?.close(1000);
        void this.context?.close().catch(() => {});
        this.save(true);
        this.view.state = 'ended';
        this.view.reason = reason;
        this.publish();
    };

    private leave = () => this.finish('you');
    private publish() { this.onChange({ ...this.view, lines: this.view.lines.map(line => ({ ...line })) }); }

    private async connect() {
        const Sound = window.AudioContext || (window as any).webkitAudioContext;
        if (!Sound || !window.WebSocket || !window.AudioWorkletNode || !navigator.mediaDevices?.getUserMedia) throw new Error('browser');
        const context: AudioContext = this.context = new Sound();
        void context.resume();
        this.output = context.createGain();
        this.meter = context.createAnalyser();
        this.meter.fftSize = 1024;
        this.meter.smoothingTimeConstant = 0.35;
        this.output.connect(this.meter).connect(context.destination);

        // A call without a microphone is no use to anyone, so it stops here and the screen says how to fix it.
        const mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
            .catch(error => { throw new Error(['NotAllowedError', 'SecurityError'].includes(error?.name) ? 'micBlocked' : 'micMissing'); });
        if (this.closed) { mic.getTracks().forEach(track => track.stop()); return; }
        this.mic = mic;
        mic.getAudioTracks()[0]?.addEventListener('ended', () => this.finish('micMissing'));
        this.view.asking = false;
        this.publish();
        void context.resume();
        this.startRinging(context);

        const [response] = await Promise.all([
            post('start', { agreed: true, language: this.language, page: location.pathname }),
            context.audioWorklet.addModule('/voice-mic.js'),
        ]);
        const line = await response.json();
        this.pass = line;
        if (this.closed) { this.save(true); return; }

        const socket = this.socket = new WebSocket(SOCKET + encodeURIComponent(line.pass));
        socket.binaryType = 'arraybuffer';
        this.timers.push(setTimeout(() => { if (this.view.state === 'calling') this.finish('server'); }, 15000));
        socket.onopen = () => socket.send(JSON.stringify({ setup: { model: line.model } }));
        socket.onmessage = event => {
            let message;
            try { message = JSON.parse(typeof event.data === 'string' ? event.data : new TextDecoder().decode(event.data)); } catch { return; }
            if (message.setupComplete) this.answered(context);
            this.hear(message);
        };
        socket.onclose = () => this.finish(this.view.state === 'calling' ? 'server' : 'line');
    }

    private answered(context: AudioContext) {
        if (this.view.state !== 'calling' || this.closed) return;
        this.ring?.disconnect();
        this.view.state = 'live';
        this.began = Date.now();
        const node = new AudioWorkletNode(context, 'rq-mic', { numberOfInputs: 1, numberOfOutputs: 1 });
        context.createMediaStreamSource(this.mic!).connect(node);
        node.connect(context.destination);
        this.lastSound = Date.now();
        node.port.onmessage = event => {
            if (this.view.muted || new Int16Array(event.data).some(Boolean)) this.lastSound = Date.now();
            this.send({ realtimeInput: { audio: { data: pack(event.data), mimeType: 'audio/pcm;rate=16000' } } });
        };
        this.tell(`Note from the phone system: the call has started. Greet the caller now${this.pass?.greeting ? `, in Bangla, with exactly these words: ${this.pass.greeting}` : '.'}${this.need ? ` Before calling, they chose this on the website: "${this.need}" So after the greeting, ask about that instead of asking how you can help.` : ''}`);
        this.timers.push(setInterval(() => this.tick(), 1000));
        this.publish();
    }

    private send(body: object) { if (this.socket?.readyState === 1) this.socket.send(JSON.stringify(body)); }
    private tell(text: string) { this.quiet = 0; this.send({ realtimeInput: { text } }); }

    private hear(message: any) {
        const content = message.serverContent;
        if (content) {
            if (content.interrupted) { this.silence(); this.agentTurn = null; }
            if (content.inputTranscription?.text) { this.quiet = 0; this.nudged = false; this.say('caller', content.inputTranscription.text); }
            if (content.outputTranscription?.text) this.say('agent', content.outputTranscription.text);
            for (const part of content.modelTurn?.parts || []) if (part.inlineData?.data) this.play(part.inlineData.data);
            if (content.turnComplete) { this.agentTurn = null; this.save(); }
        }
        if (message.toolCall) this.runTools(message.toolCall.functionCalls || []);
        if (message.goAway && !this.warned) {
            this.warned = true;
            this.tell('Note from the phone system: the line closes in a few seconds. Say goodbye now in one sentence.');
        }
    }

    private runTools(calls: any[]) {
        const functionResponses = calls.map(call => {
            if (call.name === 'save_contact') {
                for (const key of DETAILS) if (typeof call.args?.[key] === 'string' && call.args[key].trim()) this.details[key] = call.args[key].trim();
                this.save();
                return { id: call.id, name: call.name, scheduling: 'WHEN_IDLE', response: { result: 'Saved. If you have not answered yet, read the detail back once to confirm it. If you already did, say nothing.' } };
            }
            if (call.name === 'show_whatsapp' || call.name === 'show_booking') {
                const link = call.name === 'show_whatsapp' ? 'whatsapp' : 'booking';
                if (!this.view.links.includes(link)) this.view.links = [...this.view.links, link];
                this.publish();
                return { id: call.id, name: call.name, scheduling: 'SILENT', response: { result: 'The button is on the screen.' } };
            }
            if (call.name === 'end_call') this.hangingUp = true;
            return { id: call.id, name: call.name, response: { result: 'ok' } };
        });
        if (!this.hangingUp) this.send({ toolResponse: { functionResponses } });
    }

    // The caller's words can arrive just after the assistant starts to answer, so they go above that answer.
    private say(who: 'caller' | 'agent', text: string) {
        const { lines } = this.view;
        let line;
        if (who === 'agent') {
            if (!this.agentTurn) { this.agentTurn = { who, text: '' }; lines.push(this.agentTurn); }
            line = this.agentTurn;
        } else {
            const at = this.agentTurn ? lines.indexOf(this.agentTurn) : lines.length;
            line = lines[at - 1]?.who === 'caller' ? lines[at - 1] : undefined;
            if (!line) { line = { who, text: '' }; lines.splice(at, 0, line); }
        }
        line.text = (line.text + text).replace(/\s+/g, ' ').trimStart();
        this.publish();
    }

    private play(data: string) {
        const raw = atob(data), size = raw.length >> 1;
        if (!this.context || !this.output || size < 3 || this.closed) return;
        const sound = this.context.createBuffer(1, size, 24000), channel = sound.getChannelData(0);
        for (let i = 0; i < size; i++) {
            const value = raw.charCodeAt(i * 2) | raw.charCodeAt(i * 2 + 1) << 8;
            channel[i] = (value > 32767 ? value - 65536 : value) / 32768;
        }
        const source = this.context.createBufferSource();
        source.buffer = sound;
        source.connect(this.output);
        this.nextSound = Math.max(this.nextSound, this.context.currentTime + 0.05);
        source.start(this.nextSound);
        this.nextSound += sound.duration;
        this.playing.add(source);
        source.onended = () => { this.playing.delete(source); this.setTalking(this.playing.size > 0); };
        this.setTalking(true);
    }

    private setTalking(talking: boolean) { if (this.view.talking !== talking) { this.view.talking = talking; this.publish(); } }

    private silence() {
        for (const source of this.playing) { source.onended = null; try { source.stop(); } catch { /* Already stopped. */ } }
        this.playing.clear();
        this.nextSound = 0;
        this.view.talking = false;
    }

    private startRinging(context: AudioContext) {
        const ring = this.ring = context.createGain();
        ring.gain.value = 0;
        ring.connect(context.destination);
        for (const frequency of [440, 480]) { const tone = context.createOscillator(); tone.frequency.value = frequency; tone.connect(ring); tone.start(); }
        const once = () => {
            const now = context.currentTime;
            ring.gain.setValueAtTime(0, now);
            ring.gain.linearRampToValueAtTime(0.035, now + 0.05);
            ring.gain.setValueAtTime(0.035, now + 1.1);
            ring.gain.linearRampToValueAtTime(0, now + 1.2);
        };
        once();
        this.timers.push(setInterval(() => { if (this.view.state === 'calling') once(); }, 3000));
    }

    private tick() {
        this.view.seconds = Math.round((Date.now() - this.began) / 1000);
        const left = (this.pass?.minutes || 5) * 60 - this.view.seconds;
        this.quiet = this.playing.size ? 0 : this.quiet + 1;
        if (this.hangingUp && this.quiet > 1) return this.finish('agent');
        if (left <= 40 && !this.warned) {
            this.warned = true;
            this.tell('Note from the phone system: about thirty seconds are left on this call. Tell the caller kindly and offer a follow-up from the team.');
        }
        if (left <= 0) return this.finish('time');
        const patient = this.view.muted;
        this.view.unheard = Date.now() - this.lastSound > 6000;
        if (!patient && this.quiet === 25 && !this.nudged) {
            this.nudged = true;
            this.tell('Note from the phone system: the caller has been quiet for a while. Ask gently whether they are still there.');
        } else if (this.quiet > (patient ? 110 : 45)) return this.finish('quiet');
        this.publish();
    }

    private save(end = false) {
        if (!this.pass) return;
        const body = { call: this.pass.call, secret: this.pass.secret, seconds: this.view.seconds, details: this.details, lines: this.view.lines, end };
        // A closing page may only send a small amount.
        const attempt = (left: number) => {
            post('save', body, end && JSON.stringify(body).length < 30000).catch(error => {
                // The end of a call matters most, so it is tried again unless the server has already closed the call.
                if (end && left && error?.status !== 404) setTimeout(() => attempt(left - 1), 3000);
            });
        };
        attempt(3);
    }
}
