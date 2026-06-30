import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useApp } from '../context/AppContext';
import './Sidebar.css';

const getSections = (t) => [
  {
    key: 'main',
    items: [
      { icon: 'home', label: t('navigation.home'), to: '/' },
      { icon: 'explore', label: t('navigation.explore'), to: '/explore' },
      { icon: 'shorts', label: t('navigation.shorts'), to: '/shorts' },
      { icon: 'subscriptions', label: t('navigation.subscriptions'), to: '/subscriptions' },
    ],
  },
  {
    key: 'library',
    items: [
      { icon: 'library', label: t('navigation.library'), to: '/library' },
      { icon: 'history', label: t('navigation.history'), to: '/library/history' },
      { icon: 'liked', label: t('navigation.liked_videos'), to: '/library/liked' },
      { icon: 'saved', label: t('navigation.saved'), to: '/library/saved' },
    ],
  },
  {
    key: 'more',
    items: [
      { icon: 'dashboard', label: t('navigation.dashboard'), to: '/dashboard' },
      { icon: 'upload', label: t('navigation.upload'), to: '/upload' },
      { icon: 'trending', label: t('navigation.trending'), to: '/trending' },
      { icon: 'music', label: t('navigation.music'), to: '/music' },
      { icon: 'gaming', label: t('navigation.gaming'), to: '/gaming' },
      { icon: 'news', label: t('navigation.news'), to: '/news' },
      { icon: 'sports', label: t('navigation.sports'), to: '/sports' },
      { icon: 'settings', label: t('navigation.settings'), to: '/settings' },
      { icon: 'profile', label: t('navigation.profile'), to: '/profile' },
    ],
  },
];

const icons = {
  home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
  explore: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14.5c-2.49 0-4.5-2.01-4.5-4.5S9.51 7.5 12 7.5s4.5 2.01 4.5 4.5-2.01 4.5-4.5 4.5zm0-5.5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z',
  shorts: 'M17 3H7c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H7V5h10v14zm-5-9c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z',
  subscriptions: 'M18.7 4.51l-5-2.89c-.97-.56-2.44-.56-3.41 0l-5 2.89C4.46 5.1 4 5.95 4 6.78v10.44c0 .83.46 1.68 1.3 2.27l5 2.89c.97.56 2.44.56 3.41 0l5-2.89c.83-.59 1.3-1.44 1.3-2.27V6.78c-.01-.83-.47-1.68-1.31-2.27zM12 15.5c-1.93 0-3.5-1.57-3.5-3.5S10.07 8.5 12 8.5s3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z',
  library: 'M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-3 9h-4v4h-2v-4H9V9h4V5h2v4h4v2z',
  history: 'M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z',
  liked: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
  saved: 'M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z',
  trending: 'M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z',
  music: 'M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z',
  gaming: 'M15.53 2.006c-1.47 0-2.71 1.38-3.53 3.03-.82-1.65-2.06-3.03-3.53-3.03-1.26 0-2.49.81-2.49 2.62 0 .39.07.78.19 1.16.64 2.11 3.16 4.14 5.83 5.42v2.09c-3.52.12-6.26 1.04-6.26 2.14 0 1.21 3.19 2.19 7.13 2.19s7.13-.98 7.13-2.19c0-1.1-2.74-2.02-6.26-2.14v-2.09c2.67-1.28 5.19-3.31 5.83-5.42.12-.38.19-.77.19-1.16 0-1.81-1.23-2.62-2.49-2.62z',
  news: 'M11 19h2v-6h-2v6zm0-8h2V5h-2v6zm-1 8H8v-6h2v6zm0-8H8V5h2v6zm5 8h-2v-6h2v6zm0-8h-2V5h2v6zM19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z',
  sports: 'M21 6h-2v2h-2V6h-2V4h2V2h2v2h2v2zm-10 3c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3zm0 4c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5z',
  profile: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
  settings: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z',
  upload: 'M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z',
  dashboard: 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z',
};

const Sidebar = () => {
  const { t } = useTranslation();
  const { sidebarOpen, closeSidebar } = useApp();
  const sections = getSections(t);

  return (
    <>
      {sidebarOpen && (
        <div
          className="sidebar__overlay"
          onClick={closeSidebar}
          aria-hidden="true"
          role="presentation"
        />
      )}
      <aside
        className={`sidebar ${sidebarOpen ? 'sidebar--open' : ''}`}
        aria-label={t('accessibility.main_nav_sidebar')}
      >
        <nav className="sidebar__inner" aria-label={t('accessibility.sidebar_sections')}>
          {sections.map((section, idx) => (
            <div key={section.key}>
              {idx > 0 && <hr className="sidebar__divider" aria-hidden="true" />}
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `sidebar__item ${isActive ? 'sidebar__item--active' : ''}`
                  }
                  onClick={closeSidebar}
                  aria-label={item.label}
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="22"
                    height="22"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d={icons[item.icon]} />
                  </svg>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar__footer">
          <span>© 2026 Aurora</span>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
