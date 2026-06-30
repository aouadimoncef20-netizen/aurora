import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import VideoCard from '../components/VideoCard';
import { categories } from '../data/videos';
import './Explore.css';

const Explore = ({ videos, shorts }) => {
  const { t } = useTranslation();
  const [activeTag, setActiveTag] = useState('All');

  const filtered = activeTag === 'All'
    ? videos
    : videos.filter((v) => v.category === activeTag);

  return (
    <div className="page explore" role="region" aria-label={t('navigation.explore')}>
      <div className="explore__header">
        <h1>{t('navigation.explore')}</h1>
        <p>Discover content across every category</p>
      </div>

      <div className="explore__tags" role="tablist" aria-label={t('accessibility.video_categories')}>
        {categories.map((cat) => (
          <button
            key={cat}
            className={`explore__tag ${activeTag === cat ? 'explore__tag--active' : ''}`}
            onClick={() => setActiveTag(cat)}
            role="tab"
            aria-selected={activeTag === cat}
          >
            {cat === 'AI' ? '🤖 AI' : cat === 'Live' ? '🔴 Live' : cat === 'Podcasts' ? '🎙️ Podcasts' : cat}
          </button>
        ))}
      </div>

      <div className="explore__grid" role="list" aria-label={t('navigation.explore')}>
        {filtered.map((video) => (
          <div key={video.id} role="listitem">
            <VideoCard video={video} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Explore;
