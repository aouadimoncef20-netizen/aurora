import React from 'react';
import { useTranslation } from 'react-i18next';

const styles = `
  .skip-link {
    position: fixed;
    top: -100%;
    left: 16px;
    z-index: 10000;
    padding: 10px 20px;
    background: var(--accent-gradient);
    color: #fff;
    font-size: 14px;
    font-weight: 600;
    border-radius: 0 0 8px 8px;
    text-decoration: none;
    transition: top 0.2s;
    font-family: inherit;
  }
  .skip-link:focus {
    top: 0;
    outline: 2px solid #fff;
    outline-offset: 2px;
  }
`;

const SkipLink = () => {
  const { t } = useTranslation();
  return (
    <>
      <style>{styles}</style>
      <a href="#main-content" className="skip-link" aria-label={t('player.skip_to_content')}>
        {t('player.skip_to_content')}
      </a>
    </>
  );
};

export default SkipLink;
