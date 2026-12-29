import { useLocation, useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';

export const LanguagePicker = () => {
  const { language, setLanguage } = useData();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const arabic = pathname.replace(/\/$/, '') === '/ar/international/uae';

  return (
    <div className="rq-language-picker notranslate" translate="no">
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
    </div>
  );
};
