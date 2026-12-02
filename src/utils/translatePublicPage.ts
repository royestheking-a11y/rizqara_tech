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

const localizedBrand: Record<string, string> = {
  ar: 'ريزقارا تك', bn: 'রিজকারা টেক', bg: 'Ризкара Тек', el: 'Ριζκάρα Τεκ',
  he: 'ריזקארה טק', hi: 'रिज़कारा टेक', ja: 'リズカラ・テック', kn: 'ರಿಜ್‌ಕಾರಾ ಟೆಕ್',
  ko: '리즈카라 테크', mr: 'रिझकारा टेक', ru: 'Ризкара Тек', ta: 'ரிஸ்காரா டெக்',
  te: 'రిజ్‌కారా టెక్', th: 'ริซคารา เทค', uk: 'Різкара Тек',
  zh: '里兹卡拉科技', 'zh-Hant': '里茲卡拉科技',
};
const completedTranslations = new Map<string, string>();

const excluded = 'script,style,code,pre,textarea,input,select,[contenteditable],[translate="no"],.rq-language-picker,.rq-brand-loader,.rq-admin-shell,[role="dialog"]';

export function translatePublicPage(session: TranslationSession, source: string, target: string, signal: AbortSignal, onError: () => void, onFirstBatch: () => void) {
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
  let firstBatch = true;

  async function scan() {
    if (signal.aborted) return;
    if (running) { pending = true; return; }
    running = true;
    try {
      const walker = document.createTreeWalker(root!, NodeFilter.SHOW_TEXT);
      const visible: Text[] = [];
      const belowFold: Text[] = [];
      const visibleParents = new Map<Element, boolean>();
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node as Text;
        const parent = text.parentElement;
        if (!parent || parent.closest(excluded) || !/\p{L}/u.test(text.data) ||
            changed.get(text)?.translated === text.data) continue;
        let inView = visibleParents.get(parent);
        if (inView === undefined) {
          const rect = parent.getBoundingClientRect();
          inView = rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
          visibleParents.set(parent, inView);
        }
        (inView ? visible : belowFold).push(text);
      }
      for (const [node] of changed) {
        if (!node.isConnected) changed.delete(node);
      }
      const nodes = visible.concat(belowFold);
      for (let index = 0; index < nodes.length && !signal.aborted; index += 6) {
        await Promise.all(nodes.slice(index, index + 6).map(async node => {
          const original = node.data;
          const phrase = original.trim();
          const key = JSON.stringify([source, target, phrase]);
          let translation = /^rizqara tech™?$/i.test(phrase)
            ? phrase.replace(/rizqara tech/i, localizedBrand[target] || 'RizQara Tech')
            : completedTranslations.get(key);
          if (translation === undefined) {
            let result = cache.get(phrase);
            if (!result) {
              result = session.translate(phrase, { signal });
              cache.set(phrase, result);
            }
            translation = (await result).replace(/rizqara tech/gi, localizedBrand[target] || 'RizQara Tech');
            cache.delete(phrase);
            if (!signal.aborted) {
              if (completedTranslations.size >= 1800) completedTranslations.delete(completedTranslations.keys().next().value!);
              completedTranslations.set(key, translation);
            }
          }
          const start = original.indexOf(phrase);
          const translated = original.slice(0, start) + translation + original.slice(start + phrase.length);
          if (!signal.aborted && node.isConnected && node.data === original) {
            changed.set(node, { original, translated });
            if (translated !== original) node.data = translated;
          }
        }));
        if (firstBatch && !signal.aborted) {
          firstBatch = false;
          onFirstBatch();
        }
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
  void scan();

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
