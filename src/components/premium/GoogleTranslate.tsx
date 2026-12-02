import { useId } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';

const arabicPage = '/ar/international/uae';
const englishUaePage = '/international/uae';

export const GoogleTranslate = () => {
  const { language, setLanguage } = useData();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const selectId = useId();
  const onArabicPage = pathname.replace(/\/$/, '') === arabicPage;

  return (
    <div className="rq-language-picker">
      <label htmlFor={selectId} className="block">
        <span className="sr-only">{language === 'bn' ? 'ওয়েবসাইটের ভাষা' : 'Website language'}</span>
        <select
          id={selectId}
          value={onArabicPage ? 'ar-AE' : language}
          onChange={event => {
            const next = event.target.value;
            if (next === 'ar-AE') {
              navigate(arabicPage);
            } else if (next === 'en' || next === 'bn') {
              setLanguage(next);
              if (onArabicPage) navigate(next === 'en' ? englishUaePage : '/');
            }
          }}
        >
          <option value="en" lang="en">English</option>
          <option value="bn" lang="bn">বাংলা</option>
          <option value="ar-AE" lang="ar-AE">العربية · UAE</option>
        </select>
      </label>
    </div>
  );
};
