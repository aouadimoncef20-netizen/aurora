import React from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../context/AppContext';
import VideoCard from '../components/VideoCard';
import Library from './Library';
import '../App.css';

const SectionPage = ({ type, allVideos, shorts, trendingVideos }) => {
  const { t } = useTranslation();
  const { playVideo } = useApp();

  if (type === 'shorts') {
    return (
      <div className="page">
        <h2 className="section-title">{t('navigation.shorts')}</h2>
        <div className="section-shorts-grid">
          {shorts.map((short) => (
            <div key={short.id} className="section-short-card">
              <img src={short.thumbnail} alt={short.title} loading="lazy" />
              <div className="section-short-info">
                <h4>{short.title}</h4>
                <p>{short.channel} · {short.views}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (['history', 'liked', 'saved'].includes(type)) {
    return <Library section={type} />;
  }

  let filtered = [];
  switch (type) {
    case 'subscriptions':
      filtered = allVideos.filter((v) => v.verified);
      break;
    case 'trending':
      filtered = [...trendingVideos, ...allVideos].sort((a, b) => {
        const viewsA = parseInt(a.views.replace(/[^0-9]/g, ''));
        const viewsB = parseInt(b.views.replace(/[^0-9]/g, ''));
        return viewsB - viewsA;
      });
      break;
    case 'music':
      filtered = allVideos.filter((v) => v.category === 'Music');
      break;
    case 'gaming':
      filtered = allVideos.filter((v) => v.category === 'Gaming');
      break;
    case 'news':
      filtered = allVideos.filter((v) => v.category === 'News');
      break;
    case 'sports':
      filtered = allVideos.filter((v) => v.category === 'Sports');
      break;
    default:
      filtered = allVideos;
  }

  const title = t(`navigation.${type}`, type.charAt(0).toUpperCase() + type.slice(1));

  return (
    <div className="page" role="region" aria-label={title}>
      <div className="section-header">
        <h2>{title}</h2>
        <span className="section-count" aria-label={`${filtered.length} ${t('video.views')}`}>{filtered.length}</span>
      </div>
      {filtered.length === 0 ? (
        <div className="home__empty" role="status">
          <svg viewBox="0 0 24 24" width="48" height="48" fill="var(--text-tertiary)" aria-hidden="true">
            <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
          </svg>
          <h3>{t('common.nothing_here_yet')}</h3>
          <p>Videos will appear here as you explore</p>
        </div>
      ) : (
        <div className="home__grid">
          {filtered.map((video) => (
            <div
              key={video.id}
              onClick={() => playVideo(video)}
              role="button"
              tabIndex={0}
              aria-label={`Play ${video.title}`}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); playVideo(video); } }}
            >
              <VideoCard video={video} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SectionPage;
