import React from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../context/AppContext';
import './BottomNav.css';

const getTabs = (t) => [
  {
    id: 'home',
    label: t('navigation.home'),
    icon: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
  },
  {
    id: 'explore',
    label: t('navigation.explore'),
    icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14.5c-2.49 0-4.5-2.01-4.5-4.5S9.51 7.5 12 7.5s4.5 2.01 4.5 4.5-2.01 4.5-4.5 4.5zm0-5.5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z',
  },
  {
    id: 'library',
    label: t('navigation.library'),
    icon: 'M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-3 9h-4v4h-2v-4H9V9h4V5h2v4h4v2z',
  },
  {
    id: 'profile',
    label: t('navigation.profile'),
    icon: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
  },
];

const BottomNav = () => {
  const { t } = useTranslation();
  const { currentPage, navigate } = useApp();
  const tabs = getTabs(t);

  // Only show on home/explore/library/profile pages, not on video
  if (currentPage === 'video' || currentPage === 'channel') return null;

  return (
    <nav className="bottom-nav" aria-label={t('accessibility.main_nav')}>
      {tabs.map((tab) => {
        const active = currentPage === tab.id;
        return (
          <button
            key={tab.id}
            className={`bottom-nav__item ${active ? 'bottom-nav__item--active' : ''}`}
            onClick={() => navigate(tab.id)}
            aria-label={tab.label}
            aria-current={active ? 'page' : undefined}
          >
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill={active ? 'var(--accent-1)' : 'currentColor'}
              aria-hidden="true"
            >
              <path d={tab.icon} />
            </svg>
            <span className="bottom-nav__label">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

export default BottomNav;
