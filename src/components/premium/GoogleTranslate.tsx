import { useEffect, useId, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { browserTranslator, machineLanguages, translatePublicPage } from '../../utils/translatePublicPage';

const arabicPage = '/ar/international/uae';
const englishUaePage = '/international/uae';
const names = machineLanguages.map(code => ({
  code,
  name: new Intl.DisplayNames([code], { type: 'language' }).of(code) || code,
}));

export const GoogleTranslate = () => {
  const { language, setLanguage } = useData();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const selectId = useId();
  const request = useRef<AbortController | null>(null);
  const restore = useRef<(() => void) | null>(null);
  const [target, setTarget] = useState('');
  const [status, setStatus] = useState('');
  const onArabicPage = pathname.replace(/\/$/, '') === arabicPage;
  const translator = browserTranslator();

  useEffect(() => () => {
    request.current?.abort();
    restore.current?.();
  }, []);

  useEffect(() => {
    if (!onArabicPage) return;
    request.current?.abort();
    restore.current?.();
    restore.current = null;
    setTarget('');
    setStatus('');
  }, [onArabicPage]);

  async function changeLanguage(next: string) {
    request.current?.abort();
    restore.current?.();
    restore.current = null;
    setTarget('');
    setStatus('');

    if (next === 'ar-AE') {
      navigate(arabicPage);
      return;
    }
    if (next === 'en' || next === 'bn') {
      setLanguage(next);
      if (onArabicPage) navigate(next === 'en' ? englishUaePage : '/');
      return;
    }
    if (!translator) return;

    const controller = new AbortController();
    request.current = controller;
    setTarget(next);
    setStatus('Loading language…');
    const fallback = () => {
      controller.abort();
      restore.current?.();
      restore.current = null;
      setTarget('');
      setStatus('Translation is unavailable on this device. Try your browser’s Translate feature.');
    };
    try {
      const session = await translator.create({ sourceLanguage: language, targetLanguage: next, signal: controller.signal });
      if (controller.signal.aborted) { session.destroy(); return; }
      setStatus('Translating…');
      restore.current = translatePublicPage(session, language, next, controller.signal, fallback, () => setStatus(''));
    } catch {
      if (!controller.signal.aborted) fallback();
    }
  }

  return (
    <div className="rq-language-picker">
      <label htmlFor={selectId} className="block">
        <span className="sr-only">{language === 'bn' ? 'ওয়েবসাইটের ভাষা' : 'Website language'}</span>
        <select id={selectId} value={target || (onArabicPage ? 'ar-AE' : language)}
          onChange={event => void changeLanguage(event.target.value)}>
          <option value="en" lang="en">English</option>
          <option value="bn" lang="bn">বাংলা</option>
          <option value="ar-AE" lang="ar-AE">العربية · UAE</option>
          <optgroup label={translator && !onArabicPage ? 'On-device translation' : 'Use browser translation'} disabled={!translator || onArabicPage}>
            {names.map(({ code, name }) => <option key={code} value={code} lang={code}>{name}</option>)}
          </optgroup>
        </select>
      </label>
      {status && <span className="rq-language-status" role="status">{status}</span>}
    </div>
  );
};
