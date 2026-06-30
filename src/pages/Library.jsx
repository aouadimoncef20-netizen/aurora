import React from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../context/AppContext';
import VideoCard from '../components/VideoCard';
import './Library.css';

const tabs = [
  { key: 'history', label: 'history', icon: 'history' },
  { key: 'liked', label: 'liked', icon: 'heart' },
  { key: 'saved', label: 'saved', icon: 'bookmark' },
];

const emptyMessages = {
  history: 'no_history_yet',
  liked: 'no_liked_yet',
  saved: 'no_saved_yet',
};

const emptyActions = {
  history: 'watch',
  liked: 'like',
  saved: 'save',
};

const Library = ({ section }) => {
  const { t } = useTranslation();
  const { watchHistory, likedVideos, savedVideos, playVideo } = useApp();
  const activeSection = section || 'history';

  const dataMap = { history: watchHistory, liked: likedVideos, saved: savedVideos };
  const items = dataMap[activeSection] || [];

  const handleTabClick = (tabKey) => {
    // Navigate via router if available
    window.history.pushState({}, '', `/library/${tabKey}`);
  };

  const handleItemClick = (video) => {
    playVideo(video);
  };

  return (
    <div className="page library" role="region" aria-label={t('navigation.library')}>
      <div className="library__header">
        <h1>{t('navigation.library')}</h1>
      </div>

      <div className="library__tabs" role="tablist" aria-label={t('accessibility.library_sections')}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={`library__tab ${activeSection === tab.key ? 'library__tab--active' : ''}`}
            onClick={() => handleTabClick(tab.key)}
            role="tab"
            aria-selected={activeSection === tab.key}
            aria-label={`${t(`library.${tab.label}`)} (${dataMap[tab.key].length})`}
          >
            {t(`library.${tab.label}`)}
            <span className="library__tab-count" aria-hidden="true">
              {dataMap[tab.key].length}
            </span>
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="home__empty" role="status">
          <svg viewBox="0 0 24 24" width="48" height="48" fill="var(--text-tertiary)" aria-hidden="true">
            <path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-3 9h-4v4h-2v-4H9V9h4V5h2v4h4v2z"/>
          </svg>
          <h3>{t(`library.${emptyMessages[activeSection]}`)}</h3>
          <p>{t('library.videos_will_appear', { action: t(`library.actions.${emptyActions[activeSection]}`) })}</p>
        </div>
      ) : (
        <div className="home__grid" role="list" aria-label={`${t(`library.${activeSection}`)} videos`}>
          {items.map((video) => (
            <div key={video.id} role="listitem">
              <VideoCard video={video} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Library;
