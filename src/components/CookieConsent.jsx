import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './CookieConsent.css';

const CookieConsent = () => {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('aurora_cookies');
    if (!consent) {
      // Delay showing to not block initial render
      const t = setTimeout(() => setVisible(true), 1000);
      return () => clearTimeout(t);
    }
  }, []);

  const acceptAll = () => {
    localStorage.setItem('aurora_cookies', 'all');
    setVisible(false);
  };

  const acceptEssential = () => {
    localStorage.setItem('aurora_cookies', 'essential');
    setVisible(false);
  };

  const decline = () => {
    localStorage.setItem('aurora_cookies', 'declined');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="cookie-banner" role="dialog" aria-label={t('common.cookies_title')}>
      <div className="cookie-content">
        <p className="cookie-text">
          {t('common.cookies_message')}{' '}
          <Link to="/privacy" className="cookie-link" onClick={() => setVisible(false)}>
            {t('common.learn_more')}
          </Link>
        </p>
        <div className="cookie-buttons">
          <button onClick={decline} className="cookie-btn">{t('common.decline')}</button>
          <button onClick={acceptEssential} className="cookie-btn-essential">{t('common.essential_only')}</button>
          <button onClick={acceptAll} className="cookie-btn-accept">{t('common.accept_all')}</button>
        </div>
      </div>
    </div>
  );
};

export default CookieConsent;
