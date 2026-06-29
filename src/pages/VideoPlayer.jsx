import React, { useState } from 'react';
import Comments from '../components/Comments';
import { useApp } from '../context/AppContext';
import './VideoPlayer.css';

const VideoPlayer = ({ video, relatedVideos }) => {
  const {
    goBack, playVideo, navigateToChannel,
    isLiked, toggleLike, isSaved, toggleSave,
    isSubscribed, toggleSubscribe, addToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState('info');
  const [showFullDesc, setShowFullDesc] = useState(false);

  const liked = isLiked(video.id);
  const saved = isSaved(video.id);
  const subbed = isSubscribed(video.channelId);

  const handleLike = () => {
    toggleLike(video);
    addToast(liked ? 'Removed from likes' : 'Added to likes', liked ? 'info' : 'success');
  };

  const handleSave = () => {
    toggleSave(video);
    addToast(saved ? 'Removed from saves' : 'Saved for later', saved ? 'info' : 'success');
  };

  const handleSubscribe = () => {
    toggleSubscribe(video.channelId);
    addToast(subbed ? `Unsubscribed` : `Subscribed to ${video.channel}`, 'success');
  };

  const handleChannel = () => navigateToChannel(video);

  const descLong = (video.description?.length || 0) > 120;

  return (
    <div className="player">
      {/* Back + Title bar */}
      <div className="player__top-bar">
        <button id="back-btn" className="player__back" onClick={goBack}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
          </svg>
        </button>
        <div className="player__top-info">
          <h1 className="player__top-title">{video.title}</h1>
        </div>
      </div>

      <div className="player__layout">
        {/* Main */}
        <div className="player__main">
          {/* Video Player */}
          <div className="player__screen">
            <div className="player__screen-inner">
              <img src={video.thumbnail} alt={video.title} loading="eager" />
              <div className="player__screen-gradient" />
              <div className="player__play-btn">
                <svg viewBox="0 0 24 24" width="48" height="48" fill="#fff">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              </div>
              <div className="player__bottom-bar">
                <div className="player__progress">
                  <div className="player__progress-fill" style={{ width: '18%' }} />
                </div>
                <div className="player__controls">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="#fff"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>
                  <svg viewBox="0 0 24 24" width="26" height="26" fill="#fff"><path d="M8 5v14l11-7z"/></svg>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="#fff"><path d="M18 18l-8.5-6L18 6v12zM6 6v12h2V6H6z"/></svg>
                  <span className="player__time">7:32 / 42:15</span>
                </div>
              </div>
            </div>
          </div>

          {/* Channel + Actions */}
          <div className="player__actions">
            <div className="player__channel" onClick={handleChannel}>
              <div className="player__channel-avatar">
                <span>{video.channelAvatar || video.channel[0]}</span>
              </div>
              <div className="player__channel-info">
                <strong>
                  {video.channel}
                  {video.verified && (
                    <svg viewBox="0 0 24 24" width="14" height="14" style={{ marginLeft: 4 }}>
                      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="var(--accent-1)"/>
                    </svg>
                  )}
                </strong>
                <span>{video.views} views</span>
              </div>
              <button
                className={`player__sub ${subbed ? 'player__sub--active' : ''}`}
                onClick={handleSubscribe}
              >
                {subbed ? 'Subscribed' : 'Subscribe'}
              </button>
            </div>

            <div className="player__buttons">
              <button className={`player__btn ${liked ? 'player__btn--liked' : ''}`} onClick={handleLike} title={liked ? 'Unlike' : 'Like'}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  {liked
                    ? <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                    : <path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z"/>
                  }
                </svg>
                <span>{video.views.replace('M', '').replace('K', '')}K</span>
              </button>
              <button className={`player__btn ${saved ? 'player__btn--saved' : ''}`} onClick={handleSave}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  {saved
                    ? <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"/>
                    : <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2zm0 15l-5-2.18L7 18V5h10v13z"/>
                  }
                </svg>
              </button>
              <button className="player__btn">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z"/>
                </svg>
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="player__desc">
            <p className="player__desc-meta">{video.views} views · {video.timestamp}</p>
            <p className={showFullDesc || !descLong ? '' : 'player__desc-clamp'}>
              {video.description}
            </p>
            {descLong && (
              <button className="player__desc-toggle" onClick={() => setShowFullDesc(!showFullDesc)}>
                {showFullDesc ? 'Show less' : '...more'}
              </button>
            )}
          </div>

          {/* Tabs: Info / Comments */}
          <div className="player__tabs">
            <button
              className={`player__tab ${activeTab === 'info' ? 'player__tab--active' : ''}`}
              onClick={() => setActiveTab('info')}
            >
              About
            </button>
            <button
              className={`player__tab ${activeTab === 'comments' ? 'player__tab--active' : ''}`}
              onClick={() => setActiveTab('comments')}
            >
              Comments
            </button>
          </div>

          {activeTab === 'comments' && <Comments videoId={video.id} />}
        </div>

        {/* Sidebar: Up Next */}
        <aside className="player__sidebar">
          <h3 className="player__sidebar-title">Up Next</h3>
          <div className="player__related">
            {relatedVideos
              .filter((v) => v.id !== video.id)
              .slice(0, 8)
              .map((v) => (
                <div key={v.id} className="player__related-item" onClick={() => playVideo(v)}>
                  <div className="player__related-thumb">
                    <img src={v.thumbnail} alt={v.title} loading="lazy" />
                    <span className="video-card__duration">{v.duration}</span>
                  </div>
                  <div className="player__related-info">
                    <h4>{v.title}</h4>
                    <p>{v.channel}</p>
                    <p>{v.views} · {v.timestamp}</p>
                  </div>
                </div>
              ))}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default VideoPlayer;
