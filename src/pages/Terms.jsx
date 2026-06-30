import React from 'react';
import { useTranslation } from 'react-i18next';
import './Legal.css';

const Terms = () => {
  const { t } = useTranslation();

  return (
    <div className="page legal-page" role="region" aria-label={t('errors.terms_of_service')}>
      <div className="section-header">
        <h1>{t('errors.terms_of_service')}</h1>
        <p className="legal-date">Last updated: June 2026</p>
      </div>
      <div className="legal-section">
        <h2>{t('terms.acceptance')}</h2>
        <p>{t('terms.acceptance_text')}</p>
      </div>
      <div className="legal-section">
        <h2>{t('terms.account_terms')}</h2>
        <p>{t('terms.account_terms_text')}</p>
      </div>
      <div className="legal-section">
        <h2>{t('terms.content')}</h2>
        <p>{t('terms.content_text')}</p>
      </div>
      <div className="legal-section">
        <h2>{t('terms.prohibited_uses')}</h2>
        <p>{t('terms.prohibited_uses_text')}</p>
      </div>
      <div className="legal-section">
        <h2>{t('terms.termination')}</h2>
        <p>{t('terms.termination_text')}</p>
      </div>
      <div className="legal-section">
        <h2>{t('terms.limitation_of_liability')}</h2>
        <p>{t('terms.limitation_of_liability_text')}</p>
      </div>
      <div className="legal-section">
        <h2>{t('terms.contact')}</h2>
        <p>{t('terms.contact_text')}</p>
      </div>
    </div>
  );
};

export default Terms;
