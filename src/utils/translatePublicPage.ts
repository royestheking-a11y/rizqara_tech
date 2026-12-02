export const machineLanguages = [
  'ar', 'bg', 'cs', 'da', 'de', 'el', 'es', 'fi', 'fr', 'hi', 'hr', 'hu',
  'id', 'it', 'he', 'ja', 'kn', 'ko', 'lt', 'mr', 'nl', 'no', 'pl', 'pt',
  'ro', 'ru', 'sk', 'sl', 'sv', 'ta', 'te', 'th', 'tr', 'uk', 'vi', 'zh', 'zh-Hant',
];

type TranslationSession = {
  translate: (text: string, options: { signal: AbortSignal }) => Promise<string>;
  destroy: () => void;
};

export function browserTranslator() {
  return (window as Window & {
    Translator?: {
      create: (options: { sourceLanguage: string; targetLanguage: string; signal: AbortSignal }) => Promise<TranslationSession>;
    };
  }).Translator;
}

const excluded = 'script,style,code,pre,textarea,input,select,[contenteditable],[translate="no"],.rq-language-picker,.rq-brand-loader,.rq-admin-shell,[role="dialog"]';

export function translatePublicPage(session: TranslationSession, target: string, signal: AbortSignal, onError: () => void) {
  const root = document.getElementById('root');
  if (!root) return () => session.destroy();
  const changed = new Map<Text, { original: string; translated: string }>();
  const cache = new Map<string, Promise<string>>();
  const previousLang = document.documentElement.lang;
  const previousDir = document.documentElement.dir;
  document.documentElement.lang = target;
  document.documentElement.dir = ['ar', 'he'].includes(target) ? 'rtl' : 'ltr';

  let timer: number | undefined;
  let running = false;
  let pending = false;

  async function scan() {
    if (signal.aborted) return;
    if (running) { pending = true; return; }
    running = true;
    try {
      const walker = document.createTreeWalker(root!, NodeFilter.SHOW_TEXT);
      const nodes: Text[] = [];
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node as Text;
        if (text.parentElement && !text.parentElement.closest(excluded) && /\p{L}/u.test(text.data) &&
            changed.get(text)?.translated !== text.data) nodes.push(text);
      }
      for (const [node] of changed) {
        if (!node.isConnected) changed.delete(node);
      }
      for (let index = 0; index < nodes.length && !signal.aborted; index += 6) {
        await Promise.all(nodes.slice(index, index + 6).map(async node => {
          const original = node.data;
          const phrase = original.trim();
          let result = cache.get(phrase);
          if (!result) {
            result = session.translate(phrase, { signal });
            if (cache.size >= 600) cache.clear();
            cache.set(phrase, result);
          }
          const translation = await result;
          const start = original.indexOf(phrase);
          const translated = original.slice(0, start) + translation + original.slice(start + phrase.length);
          if (!signal.aborted && node.isConnected && node.data === original) {
            changed.set(node, { original, translated });
            if (translated !== original) node.data = translated;
          }
        }));
      }
    } catch {
      if (!signal.aborted) onError();
    } finally {
      running = false;
      if (pending) { pending = false; schedule(); }
    }
  }

  function schedule() {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => void scan(), 80);
  }

  const observer = new MutationObserver(schedule);
  observer.observe(root, { subtree: true, childList: true, characterData: true });
  schedule();

  return () => {
    observer.disconnect();
    window.clearTimeout(timer);
    session.destroy();
    for (const [node, entry] of changed) {
      if (node.data === entry.translated) node.data = entry.original;
    }
    document.documentElement.lang = previousLang;
    document.documentElement.dir = previousDir;
  };
}
