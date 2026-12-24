/** Something a visitor can tell Rizqia before the conversation starts. */
export type RizqiaTopic = { need: string; needBn: string };
export type RizqiaRequest = { mode: 'call' | 'chat'; topic?: RizqiaTopic };

const EVENT = 'rizqia-open';

/** Opens Rizqia's window from anywhere on the page. */
export const openRizqia = (request: RizqiaRequest) => window.dispatchEvent(new CustomEvent(EVENT, { detail: request }));

export const onOpenRizqia = (listener: (request: RizqiaRequest) => void) => {
    const handle = (event: Event) => listener((event as CustomEvent<RizqiaRequest>).detail);
    window.addEventListener(EVENT, handle);
    return () => window.removeEventListener(EVENT, handle);
};
