import React from 'react';
import { useTranslation } from 'react-i18next';
import ThemeToggle from '../components/ThemeToggle';
import LanguageSwitcher from '../components/LanguageSwitcher';
import './Settings.css';

const Settings = () => {
  const { t } = useTranslation();

  return (
    <div className="page settings-page" role="region" aria-label={t('navigation.settings')}>
      <div className="section-header">
        <h1>{t('navigation.settings')}</h1>
      </div>

      <div className="settings-section">
        <h2>{t('settings.theme')}</h2>
        <p>{t('settings.theme_description')}</p>
        <ThemeToggle />
      </div>

      <div className="settings-section">
        <h2>{t('settings.language')}</h2>
        <p>{t('settings.language_description')}</p>
        <LanguageSwitcher />
      </div>

      <div className="settings-section">
        <h2>{t('settings.about')}</h2>
        <p className="settings-about">
          Aurora is a reimagined video discovery platform with a magazine-inspired editorial layout.
          Built around vibes, discovery, and visual polish.
        </p>
        <div className="settings-footer">
          <span>v2.0</span>
          <span>·</span>
          <span>© 2026 Aurora</span>
        </div>
      </div>
    </div>
  );
};

export default Settings;
