import React from 'react';
import { useTranslation } from 'react-i18next';
import VideoCard from '../components/VideoCard';
import { useApp } from '../context/AppContext';
import { videos, trendingVideos } from '../data/videos';
import './ChannelPage.css';

const ChannelPage = ({ channelId }) => {
  const { t } = useTranslation();
  const { isSubscribed, toggleSubscribe, playVideo, addToast } = useApp();

  const allVideos = [...videos, ...trendingVideos];
  const target = allVideos.find((v) => v.channelId === channelId);
  if (!target) return null;

  const channelVideos = allVideos.filter((v) => v.channel === target.channel);
  const subbed = isSubscribed(channelId);

  const handleSub = () => {
    toggleSubscribe(channelId);
    addToast(subbed ? t('errors.unsubscribed') : t('errors.subscribed_to', { channel: target.channel }), 'success');
  };

  return (
    <div className="channel">
      {/* Banner */}
      <div className="channel__banner">
        <div className="channel__banner-glow" />
      </div>

      {/* Header */}
      <div className="channel__header">
        <div className="channel__avatar">
          <span>{target.channelAvatar}</span>
        </div>
        <div className="channel__info">
          <h1 className="channel__name">
            {target.channel}
            {target.verified && (
              <svg viewBox="0 0 24 24" width="16" height="16">
                <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="var(--accent-1)"/>
              </svg>
            )}
          </h1>
          <p className="channel__meta">
            {channelVideos.length} videos · {target.views} {t('video.views')}
          </p>
          <p className="channel__desc">{target.description?.slice(0, 100)}...</p>
        </div>
        <button className={`channel__sub ${subbed ? 'channel__sub--active' : ''}`} onClick={handleSub}>
          {subbed ? t('video.subscribed') : t('video.subscribe')}
        </button>
      </div>

      <div className="channel__divider" />

      <div className="channel__videos-header">
        <h2>Videos</h2>
        <span className="channel__count">{channelVideos.length}</span>
      </div>

      <div className="channel__grid">
        {channelVideos.map((video) => (
          <div key={video.id} onClick={() => playVideo(video)}>
            <VideoCard video={video} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChannelPage;
