import { useEffect, useId, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';

type TranslateWidget = new (options: { pageLanguage: string; autoDisplay: boolean }, id: string) => unknown;
const host = (import.meta.env.SSR ? {} : window) as Window & {
  google?: { translate?: { TranslateElement?: TranslateWidget } };
  rizqaraTranslateReady?: () => void;
};

let widgetRequest: Promise<TranslateWidget> | undefined;

function loadWidget() {
  const existing = host.google?.translate?.TranslateElement;
  if (existing) return Promise.resolve(existing);
  if (widgetRequest) return widgetRequest;

  widgetRequest = new Promise<TranslateWidget>((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => {
      script.remove();
      delete host.rizqaraTranslateReady;
      reject(new Error('Website translation unavailable'));
    };
    const timer = window.setTimeout(fail, 8000);
    script.onerror = () => { window.clearTimeout(timer); fail(); };
    host.rizqaraTranslateReady = () => {
      window.clearTimeout(timer);
      const Widget = host.google?.translate?.TranslateElement;
      delete host.rizqaraTranslateReady;
      if (Widget) resolve(Widget);
      else fail();
    };
    script.async = true;
    script.src = 'https://translate.google.com/translate_a/element.js?cb=rizqaraTranslateReady&hl=en';
    document.head.append(script);
  }).catch(error => {
    widgetRequest = undefined;
    throw error;
  });
  return widgetRequest;
}

export const GoogleTranslate = () => {
  const { language, setLanguage } = useData();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const id = useId();
  const widgetId = `rq-language-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const [ready, setReady] = useState(false);
  const arabic = pathname.replace(/\/$/, '') === '/ar/international/uae';

  useEffect(() => {
    let active = true;
    const mount = document.getElementById(widgetId);
    let observer: MutationObserver | undefined;
    void loadWidget().then(Widget => {
      if (!active || !mount) return;
      const check = () => {
        const select = mount.querySelector('select');
        if (!select) return;
        select.setAttribute('aria-label', 'Website language');
        setReady(true);
        observer?.disconnect();
      };
      observer = new MutationObserver(check);
      observer.observe(mount, { childList: true, subtree: true });
      new Widget({ pageLanguage: 'en', autoDisplay: false }, widgetId);
      check();
    }).catch(() => {});
    return () => {
      active = false;
      observer?.disconnect();
      mount?.replaceChildren();
    };
  }, [widgetId]);

  return (
    <div className="rq-language-picker notranslate" translate="no">
      <div id={widgetId} className="rq-language-widget" hidden={!ready || arabic || language !== 'en'} />
      {(!ready || arabic || language !== 'en') && (
        <select aria-label="Website language" value={arabic ? 'ar-AE' : language} onChange={event => {
          const next = event.target.value;
          if (next === 'ar-AE') navigate('/ar/international/uae');
          else if (next === 'en' || next === 'bn') {
            setLanguage(next);
            if (arabic) navigate(next === 'en' ? '/international/uae' : '/');
          }
        }}>
          <option value="en" lang="en">English</option>
          <option value="bn" lang="bn">বাংলা</option>
          <option value="ar-AE" lang="ar-AE">العربية · UAE</option>
        </select>
      )}
    </div>
  );
};
