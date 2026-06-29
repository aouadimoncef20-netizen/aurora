import React from 'react';
import { useApp } from '../context/AppContext';
import './VideoCard.css';

const VideoCard = ({ video, compact }) => {
  const { navigateToChannel } = useApp();
  const { title, channel, channelAvatar, views, timestamp, duration, thumbnail, verified, category } = video;

  const handleChannel = (e) => {
    e.stopPropagation();
    navigateToChannel(video);
  };

  return (
    <div className={`video-card ${compact ? 'video-card--compact' : ''}`}>
      <div className="video-card__thumb">
        <img src={thumbnail} alt={title} loading="lazy" />
        <span className="video-card__duration">{duration}</span>
        {category && <span className="video-card__category-tag">{category}</span>}
      </div>
      <div className="video-card__body">
        <div className="video-card__avatar" onClick={handleChannel}>
          <span>{channelAvatar}</span>
        </div>
        <div className="video-card__content">
          <h3 className="video-card__title">{title}</h3>
          <div className="video-card__meta">
            <span className="video-card__channel" onClick={handleChannel}>
              {channel}
              {verified && (
                <svg viewBox="0 0 24 24" width="12" height="12" className="video-card__badge">
                  <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="currentColor"/>
                </svg>
              )}
            </span>
            <span className="video-card__sep">·</span>
            <span>{views}</span>
            <span className="video-card__sep">·</span>
            <span>{timestamp}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;
