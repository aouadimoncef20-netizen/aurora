import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import './LanguageSwitcher.css';

const languages = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'ar', label: 'العربية', flag: '🇸🇦' },
];

const LanguageSwitcher = () => {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const currentLang = languages.find((l) => l.code === i18n.language) || languages[0];

  const switchLanguage = (code) => {
    i18n.changeLanguage(code);
    setOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="lang-wrapper" ref={ref}>
      <button
        className="header__action-btn lang-btn"
        onClick={() => setOpen(!open)}
        aria-label={`Language: ${currentLang.label}`}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        {currentLang.flag}
      </button>
      {open && (
        <div className="lang-dropdown" role="listbox" aria-label="Select language">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => switchLanguage(lang.code)}
              role="option"
              aria-selected={lang.code === i18n.language}
              className={`lang-option ${lang.code === i18n.language ? 'lang-option--active' : ''}`}
            >
              <span className="lang-option-icon">{lang.flag}</span>
              <span>{lang.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSwitcher;
