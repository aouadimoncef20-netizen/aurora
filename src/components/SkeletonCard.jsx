import React from 'react';
import './SkeletonCard.css';

const SkeletonCard = () => (
  <div className="sk-card">
    <div className="sk-card__thumb sk-pulse" />
    <div className="sk-card__body">
      <div className="sk-card__av sk-pulse" />
      <div className="sk-card__lines">
        <div className="sk-card__line sk-pulse" style={{ width: '90%' }} />
        <div className="sk-card__line sk-pulse" style={{ width: '65%' }} />
        <div className="sk-card__line sk-pulse" style={{ width: '40%' }} />
      </div>
    </div>
  </div>
);

export default SkeletonCard;
