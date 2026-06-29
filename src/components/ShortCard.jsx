import React from 'react';
import './ShortCard.css';

const ShortCard = ({ short }) => {
  const { title, channel, views, thumbnail } = short;

  return (
    <div className="short-card">
      <div className="short-card__thumb">
        <img src={thumbnail} alt={title} loading="lazy" />
        <div className="short-card__overlay">
          <div className="short-card__play-icon">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="#fff">
              <path d="M8 5v14l11-7z"/>
            </svg>
          </div>
        </div>
      </div>
      <div className="short-card__info">
        <h4 className="short-card__title">{title}</h4>
        <p className="short-card__channel">{channel}</p>
        <p className="short-card__views">{views} views</p>
      </div>
    </div>
  );
};

export default ShortCard;
