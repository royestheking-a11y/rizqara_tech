import { useId, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useData } from '../../context/DataContext';

const machineLanguages = [
  ['ar', 'العربية'], ['zh-CN', '简体中文'], ['zh-TW', '繁體中文'],
  ['nl', 'Nederlands'], ['fr', 'Français'], ['de', 'Deutsch'],
  ['gu', 'ગુજરાતી'], ['hi', 'हिन्दी'], ['id', 'Bahasa Indonesia'],
  ['it', 'Italiano'], ['ja', '日本語'], ['ko', '한국어'],
  ['ms', 'Bahasa Melayu'], ['mr', 'मराठी'], ['ne', 'नेपाली'],
  ['fa', 'فارسی'], ['pl', 'Polski'], ['pt', 'Português'],
  ['pa', 'ਪੰਜਾਬੀ'], ['ru', 'Русский'], ['es', 'Español'],
  ['sw', 'Kiswahili'], ['tl', 'Filipino'], ['ta', 'தமிழ்'],
  ['te', 'తెలుగు'], ['th', 'ไทย'], ['tr', 'Türkçe'],
  ['uk', 'Українська'], ['ur', 'اردو'], ['vi', 'Tiếng Việt'],
];

export const GoogleTranslate = () => {
  const { language, setLanguage } = useData();
  const { pathname } = useLocation();
  const [machineLanguage, setMachineLanguage] = useState('');
  const selectId = useId();
  const bn = language === 'bn';

  // Share the production path only. Query strings and fragments can contain form context.
  const publicPage = new URL('https://www.rizqara.tech');
  publicPage.pathname = pathname;
  const translator = machineLanguage && machineLanguage !== 'all'
    ? new URL('https://translate.google.com/translate')
    : new URL('https://translate.google.com/');
  translator.search = new URLSearchParams({
    sl: 'auto',
    tl: machineLanguage && machineLanguage !== 'all' ? machineLanguage : 'en',
    u: publicPage.href,
    ...(machineLanguage === 'all' ? { op: 'websites' } : {}),
  }).toString();

  return (
    <div className="rq-language-picker">
      <label htmlFor={selectId} className="block">
        <span className="sr-only">{bn ? 'ওয়েবসাইটের ভাষা' : 'Website language'}</span>
        <select
          id={selectId}
          value={machineLanguage || language}
          onChange={event => {
            const next = event.target.value;
            if (next === 'en' || next === 'bn') {
              setLanguage(next);
              setMachineLanguage('');
            } else {
              setMachineLanguage(next);
            }
          }}
        >
          <optgroup label={bn ? 'ওয়েবসাইটের ভাষা' : 'Site languages'}>
            <option value="en" lang="en">English</option>
            <option value="bn" lang="bn">বাংলা</option>
          </optgroup>
          <optgroup label={bn ? 'স্বয়ংক্রিয় অনুবাদ' : 'Automatic translation'}>
            {machineLanguages.map(([code, name]) => (
              <option key={code} value={code} lang={code}>{name}</option>
            ))}
            <option value="all">{bn ? 'আরও ভাষা' : 'More languages'}</option>
          </optgroup>
        </select>
      </label>
      {machineLanguage && (
        <a href={translator.href} target="_blank" rel="noopener noreferrer">
          {machineLanguage === 'all'
            ? (bn ? 'Google Translate খুলুন' : 'Open Google Translate')
            : (bn ? 'অনূদিত পৃষ্ঠা খুলুন' : 'Open translated page')}
        </a>
      )}
    </div>
  );
};
