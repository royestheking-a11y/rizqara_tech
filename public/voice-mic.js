// Turns the microphone into small pieces of 16 kHz sound for the voice assistant. With no microphone it sends quiet, which keeps the line open.
registerProcessor('rq-mic', class extends AudioWorkletProcessor {
    constructor() { super(); this.out = new Int16Array(640); this.filled = 0; this.step = sampleRate / 16000; this.at = 0; this.sum = 0; this.count = 0; }
    process(inputs) {
        const input = inputs[0]?.[0];
        for (let i = 0; i < 128; i++) {
            this.sum += input ? input[i] : 0; this.count++; this.at++;
            if (this.at < this.step) continue;
            this.at -= this.step;
            this.out[this.filled++] = Math.max(-1, Math.min(1, this.sum / this.count)) * 32767;
            this.sum = this.count = 0;
            if (this.filled === 640) { this.port.postMessage(this.out.slice().buffer); this.filled = 0; }
        }
        return true;
    }
});
