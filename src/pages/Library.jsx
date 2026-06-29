import React from 'react';
import { useApp } from '../context/AppContext';
import VideoCard from '../components/VideoCard';
import './Library.css';

const tabs = [
  { key: 'history', label: 'History', icon: 'history' },
  { key: 'liked', label: 'Liked', icon: 'heart' },
  { key: 'saved', label: 'Saved', icon: 'bookmark' },
];

const Library = ({ section }) => {
  const { watchHistory, likedVideos, savedVideos, playVideo } = useApp();
  const activeSection = section || 'history';

  const dataMap = { history: watchHistory, liked: likedVideos, saved: savedVideos };
  const items = dataMap[activeSection] || [];

  return (
    <div className="page library">
      <div className="library__header">
        <h1>Library</h1>
      </div>

      <div className="library__tabs">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={`library__tab ${activeSection === tab.key ? 'library__tab--active' : ''}`}
            onClick={() => {
              // Navigate via sidebar would handle this; for direct access we navigate
              if (section) window.history.pushState({}, '', `#${tab.key}`);
            }}
          >
            {tab.label}
            <span className="library__tab-count">
              {dataMap[tab.key].length}
            </span>
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="home__empty">
          <svg viewBox="0 0 24 24" width="48" height="48" fill="var(--text-tertiary)">
            <path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-3 9h-4v4h-2v-4H9V9h4V5h2v4h4v2z"/>
          </svg>
          <h3>No {activeSection} yet</h3>
          <p>Videos you {activeSection === 'history' ? 'watch' : activeSection === 'liked' ? 'like' : 'save'} will appear here</p>
        </div>
      ) : (
        <div className="home__grid">
          {items.map((video) => (
            <div key={video.id} onClick={() => playVideo(video)}>
              <VideoCard video={video} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Library;
