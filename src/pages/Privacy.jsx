import React from 'react';
import { useTranslation } from 'react-i18next';
import './Legal.css';

const Privacy = () => {
  const { t } = useTranslation();

  return (
    <div className="page legal-page" role="region" aria-label={t('errors.privacy_policy')}>
      <div className="section-header">
        <h1>{t('errors.privacy_policy')}</h1>
        <p className="legal-date">Last updated: June 2026</p>
      </div>
      <div className="legal-section">
        <h2>{t('privacy.information_we_collect')}</h2>
        <p>{t('privacy.information_we_collect_text')}</p>
      </div>
      <div className="legal-section">
        <h2>{t('privacy.how_we_use')}</h2>
        <p>{t('privacy.how_we_use_text')}</p>
      </div>
      <div className="legal-section">
        <h2>{t('privacy.data_sharing')}</h2>
        <p>{t('privacy.data_sharing_text')}</p>
      </div>
      <div className="legal-section">
        <h2>{t('privacy.cookies')}</h2>
        <p>{t('privacy.cookies_text')}</p>
      </div>
      <div className="legal-section">
        <h2>{t('privacy.your_rights')}</h2>
        <p>{t('privacy.your_rights_text')}</p>
      </div>
      <div className="legal-section">
        <h2>{t('privacy.contact')}</h2>
        <p>{t('privacy.contact_text')}</p>
      </div>
    </div>
  );
};

export default Privacy;
