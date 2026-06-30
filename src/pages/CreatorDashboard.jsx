import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useSupabase } from '../context/SupabaseContext';
import { useApp } from '../context/AppContext';
import AuthModal from '../components/AuthModal';
import { videos } from '../data/videos';
import './CreatorDashboard.css';

/* ─── Icons ─── */
const ICONS = {
  overview: 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z',
  videos: 'M17 3H7c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H7V5h10v14zM9 7h2v2H9V7zm0 4h2v2H9v-2zm0 4h2v2H9v-2zm4-8h2v2h-2V7zm0 4h2v2h-2v-2zm0 4h2v2h-2v-2z',
  analytics: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z',
  customize: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z',
  upload: 'M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z',
  edit: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
  delete: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
  play: 'M8 5v14l11-7z',
  barChart: 'M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z',
  check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
  videoIcon: 'M17 3H7c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z',
  eye: 'M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z',
  people: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
  comment: 'M21 6h-2v4H9V6H7v10h2v-4h10v4h2V6zm-9 8V8H8v6h4z',
  chevronRight: 'M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z',
};

/* ─── Color presets for avatar ─── */
const COLOR_PRESETS = [
  '#6C5CE7', '#FD79A8', '#00CEC9', '#FFCB05',
  '#E17055', '#74B9FF', '#55EFC4', '#FDCB6E',
  '#A29BFE', '#FF7675', '#81ECEC', '#FAB1A0',
];

/* ─── Tab Definitions ─── */
const TABS = ['overview', 'videos', 'analytics', 'customize'];

/* ─── Create initial state helpers ─── */
const createInitialVideos = () => {
  // Try localStorage first
  try {
    const stored = localStorage.getItem('aurora_creator_videos');
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }

  // Seed from app data first 4 videos
  return videos.slice(0, 4).map((v, i) => ({
    id: `creator-${Date.now()}-${i}`,
    title: v.title,
    thumbnail: v.thumbnail,
    views: v.views || `${Math.floor(Math.random() * 50 + 1)}K`,
    likes: Math.floor(Math.random() * 5000 + 100),
    comments: Math.floor(Math.random() * 500 + 10),
    date: v.timestamp || '2 weeks ago',
    status: i === 0 ? 'published' : i === 1 ? 'published' : i === 2 ? 'draft' : 'processing',
  }));
};

/* ─── CreatorDashboard Component ─── */
const CreatorDashboard = () => {
  const { t } = useTranslation();
  const { user, profile, demoMode } = useSupabase();
  const { addToast } = useApp();
  const [activeTab, setActiveTab] = useState('overview');
  const [showAuth, setShowAuth] = useState(false);

  // Local state for customize tab
  const [channelName, setChannelName] = useState('');
  const [channelDesc, setChannelDesc] = useState('');
  const [avatarBg, setAvatarBg] = useState('#6C5CE7');
  const [saved, setSaved] = useState(false);

  // Creator's uploaded videos (from localStorage for demo mode)
  const [creatorVideos, setCreatorVideos] = useState(createInitialVideos);

  // Load saved customize data from localStorage
  useEffect(() => {
    try {
      const savedData = localStorage.getItem('aurora_creator_settings');
      if (savedData) {
        const { name, desc, avatar } = JSON.parse(savedData);
        if (name) setChannelName(name);
        if (desc) setChannelDesc(desc);
        if (avatar) setAvatarBg(avatar);
      }
    } catch { /* ignore */ }
  }, []);

  // Compute derived stats
  const stats = useMemo(() => {
    const totalVideos = creatorVideos.length;
    const totalViews = creatorVideos.reduce((sum, v) => {
      const num = parseInt(v.views?.replace(/[^0-9]/g, '')) || 0;
      const mult = v.views?.includes('M') ? 1000000 : v.views?.includes('K') ? 1000 : 1;
      return sum + num * mult;
    }, 0);
    const subscribers = 12483; // mock
    const totalComments = creatorVideos.reduce((sum, v) => sum + (v.comments || 0), 0);
    return { totalVideos, totalViews, subscribers, totalComments };
  }, [creatorVideos]);

  const formatViews = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  // ── Handlers ──

  const handleDeleteVideo = (id) => {
    const updated = creatorVideos.filter((v) => v.id !== id);
    setCreatorVideos(updated);
    localStorage.setItem('aurora_creator_videos', JSON.stringify(updated));
    addToast(t('dashboard.video_deleted') || 'Video deleted');
  };

  const handleSaveSettings = () => {
    const data = { name: channelName, desc: channelDesc, avatar: avatarBg };
    localStorage.setItem('aurora_creator_settings', JSON.stringify(data));
    setSaved(true);
    addToast(t('dashboard.saved') || 'Changes saved!');
    setTimeout(() => setSaved(false), 3000);
  };

  // ── Not logged in prompt ──
  if (!user && !demoMode) {
    return (
      <div className="page dashboard" role="region" aria-label={t('dashboard.overview')}>
        <div className="dashboard__signin">
          <div className="dashboard__signin-icon">
            <svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor" aria-hidden="true">
              <path d={ICONS.overview} />
            </svg>
          </div>
          <h2>{t('auth.sign_in_to_continue')}</h2>
          <p>{t('dashboard.sign_in_prompt')}</p>
          <button className="dashboard__signin-btn" onClick={() => setShowAuth(true)}>
            {t('auth.sign_in')}
          </button>
        </div>
        {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
      </div>
    );
  }

  const userName = profile?.display_name || channelName || user?.email?.split('@')[0] || 'Creator';
  const userInitial = userName[0].toUpperCase();

  // ── Render Tab Content ──

  const renderOverview = () => (
    <>
      <div className="dashboard__stats">
        <div className="dashboard__stat-card">
          <div className="dashboard__stat-icon dashboard__stat-icon--videos">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
              <path d={ICONS.videoIcon} />
            </svg>
          </div>
          <div className="dashboard__stat-info">
            <p className="dashboard__stat-number">{stats.totalVideos}</p>
            <p className="dashboard__stat-label">{t('dashboard.total_videos')}</p>
          </div>
        </div>

        <div className="dashboard__stat-card">
          <div className="dashboard__stat-icon dashboard__stat-icon--views">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
              <path d={ICONS.eye} />
            </svg>
          </div>
          <div className="dashboard__stat-info">
            <p className="dashboard__stat-number">{formatViews(stats.totalViews)}</p>
            <p className="dashboard__stat-label">{t('dashboard.total_views')}</p>
          </div>
        </div>

        <div className="dashboard__stat-card">
          <div className="dashboard__stat-icon dashboard__stat-icon--subs">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
              <path d={ICONS.people} />
            </svg>
          </div>
          <div className="dashboard__stat-info">
            <p className="dashboard__stat-number">{formatViews(stats.subscribers)}</p>
            <p className="dashboard__stat-label">{t('dashboard.subscribers')}</p>
          </div>
        </div>

        <div className="dashboard__stat-card">
          <div className="dashboard__stat-icon dashboard__stat-icon--comments">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
              <path d={ICONS.comment} />
            </svg>
          </div>
          <div className="dashboard__stat-info">
            <p className="dashboard__stat-number">{stats.totalComments}</p>
            <p className="dashboard__stat-label">{t('dashboard.comments')}</p>
          </div>
        </div>
      </div>

      {/* Quick chart preview in overview */}
      <div className="dashboard__analytics-card dashboard__analytics-card--wide">
        <h3>{t('dashboard.views_over_time')}</h3>
        <div className="dashboard__chart">
          {(creatorVideos.length > 0 ? creatorVideos.slice(0, 7).map((v, i) => ({
            label: v.title?.substring(0, 4) + '…' || `V${i + 1}`,
            value: parseInt(v.views?.replace(/[^0-9]/g, '')) || Math.floor(Math.random() * 500) + 50,
          })) : [
            { label: 'Mon', value: 0 }, { label: 'Tue', value: 0 }, { label: 'Wed', value: 0 },
            { label: 'Thu', value: 0 }, { label: 'Fri', value: 0 }, { label: 'Sat', value: 0 }, { label: 'Sun', value: 0 },
          ]).map((day) => {
            const maxVal = Math.max(...(creatorVideos.length > 0 ? creatorVideos.slice(0, 7).map((v) => parseInt(v.views?.replace(/[^0-9]/g, '')) || 1) : [1]), 1);
            return (
              <div className="dashboard__chart-bar-wrap" key={day.label}>
                <span className="dashboard__chart-value">{day.value}</span>
                <div
                  className="dashboard__chart-bar"
                  style={{ height: `${Math.max((day.value / maxVal) * 100, 4)}%` }}
                  role="img"
                  aria-label={`${day.label}: ${day.value} views`}
                />
                <span className="dashboard__chart-label">{day.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );

  const renderVideos = () => (
    <>
      <div className="dashboard__toolbar">
        <h2>{t('dashboard.videos')}</h2>
        <Link to="/upload" className="dashboard__btn">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
            <path d={ICONS.upload} />
          </svg>
          {t('dashboard.upload_new')}
        </Link>
      </div>

      {creatorVideos.length === 0 ? (
        <div className="dashboard__empty">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={ICONS.videoIcon} />
          </svg>
          <p>{t('dashboard.no_videos')}</p>
          <Link to="/upload" className="dashboard__btn">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
              <path d={ICONS.upload} />
            </svg>
            {t('dashboard.upload_new')}
          </Link>
        </div>
      ) : (
        <div className="dashboard__table-wrap">
          <table className="dashboard__table">
            <thead>
              <tr>
                <th>{t('dashboard.video')}</th>
                <th>{t('dashboard.views')}</th>
                <th>{t('video.like')}</th>
                <th>{t('video.comments')}</th>
                <th>{t('dashboard.date')}</th>
                <th>{t('dashboard.status')}</th>
                <th>{t('dashboard.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {creatorVideos.map((video) => (
                <tr key={video.id}>
                  <td>
                    <div className="dashboard__video-cell">
                      {video.thumbnail ? (
                        <img
                          className="dashboard__video-thumb"
                          src={video.thumbnail}
                          alt={video.title}
                          loading="lazy"
                        />
                      ) : (
                        <div className="dashboard__video-thumb dashboard__video-thumb--placeholder">
                          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                            <path d={ICONS.play} />
                          </svg>
                        </div>
                      )}
                      <div>
                        <p className="dashboard__video-title">{video.title}</p>
                        <span className="dashboard__video-meta">{video.date}</span>
                      </div>
                    </div>
                  </td>
                  <td>{video.views}</td>
                  <td>{typeof video.likes === 'number' ? video.likes.toLocaleString() : video.likes}</td>
                  <td>{typeof video.comments === 'number' ? video.comments : video.comments}</td>
                  <td>{video.date}</td>
                  <td>
                    <span className={`dashboard__status dashboard__status--${video.status}`}>
                      {video.status === 'published'
                        ? t('dashboard.published')
                        : video.status === 'draft'
                        ? t('dashboard.draft')
                        : t('dashboard.processing')}
                    </span>
                  </td>
                  <td>
                    <div className="dashboard__actions">
                      <button className="dashboard__btn dashboard__btn--sm dashboard__btn--edit" title={t('dashboard.edit')}>
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                          <path d={ICONS.edit} />
                        </svg>
                      </button>
                      <button
                        className="dashboard__btn dashboard__btn--sm dashboard__btn--delete"
                        title={t('dashboard.delete')}
                        onClick={() => handleDeleteVideo(video.id)}
                      >
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                          <path d={ICONS.delete} />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );

  const renderAnalytics = () => {
    // Compute real analytics from creator's videos
    const realViewsData = creatorVideos.length > 0 ? creatorVideos.map((v, i) => ({
      label: v.title?.substring(0, 6) + '…' || `Video ${i + 1}`,
      value: parseInt(v.views?.replace(/[^0-9]/g, '')) || Math.floor(Math.random() * 500) + 50,
    })).slice(0, 7) : [
      { label: 'Mon', value: 0 }, { label: 'Tue', value: 0 }, { label: 'Wed', value: 0 },
      { label: 'Thu', value: 0 }, { label: 'Fri', value: 0 }, { label: 'Sat', value: 0 }, { label: 'Sun', value: 0 },
    ];
    const maxViews = Math.max(...realViewsData.map((d) => d.value), 1);
    const totalViewsWeek = realViewsData.reduce((s, d) => s + d.value, 0);
    const engagementRate = totalViewsWeek > 0 ? Math.min(((stats.totalVideos * 5 + stats.subscribers * 0.1) / Math.max(totalViewsWeek, 1)) * 100, 100).toFixed(1) : 0;

    // Circle circumference for ring chart
    const circumference = 2 * Math.PI * 44; // r=44
    const offset = circumference - (engagementRate / 100) * circumference;

    return (
      <div className="dashboard__analytics-grid">
        {/* Views over time — bar chart */}
        <div className="dashboard__analytics-card dashboard__analytics-card--wide">
          <h3>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" style={{ verticalAlign: 'middle', marginRight: 6 }} aria-hidden="true">
              <path d={ICONS.barChart} />
            </svg>
            {t('dashboard.views_over_time')}
          </h3>
          <div className="dashboard__chart">
            {realViewsData.map((day) => {
              const heightPct = (day.value / maxViews) * 100;
              return (
                <div className="dashboard__chart-bar-wrap" key={day.label}>
                  <span className="dashboard__chart-value">{day.value}</span>
                  <div
                    className="dashboard__chart-bar"
                    style={{ height: `${Math.max(heightPct, 4)}%` }}
                    role="img"
                    aria-label={`${day.label}: ${day.value} views`}
                  />
                  <span className="dashboard__chart-label">{day.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top performing videos */}
        <div className="dashboard__analytics-card">
          <h3>{t('dashboard.top_videos')}</h3>
          <div className="dashboard__top-list">
            {(creatorVideos.length > 0 ? creatorVideos : [{ id: 'empty', title: 'No videos yet', views: '0', thumbnail: 'https://picsum.photos/seed/default/320/180' }]).map((video, idx) => {
              const rankClass = idx === 0 ? 'dashboard__top-rank--gold' : idx === 1 ? 'dashboard__top-rank--silver' : idx === 2 ? 'dashboard__top-rank--bronze' : '';
              return (
                <div className="dashboard__top-item" key={video.id}>
                  <span className={`dashboard__top-rank ${rankClass}`}>{idx + 1}</span>
                  <img
                    className="dashboard__top-thumb"
                    src={video.thumbnail}
                    alt={video.title}
                    loading="lazy"
                  />
                  <div className="dashboard__top-info">
                    <p className="dashboard__top-title">{video.title}</p>
                    <span className="dashboard__top-views">{video.views} {t('video.views')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Engagement rate */}
        <div className="dashboard__analytics-card">
          <h3>{t('dashboard.engagement')}</h3>
          <div className="dashboard__engagement">
            <div className="dashboard__engagement-ring">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <defs>
                  <linearGradient id="engagementGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6C5CE7" />
                    <stop offset="100%" stopColor="#00CEC9" />
                  </linearGradient>
                </defs>
                <circle className="dashboard__engagement-ring-bg" cx="50" cy="50" r="44" />
                <circle
                  className="dashboard__engagement-ring-fg"
                  cx="50" cy="50" r="44"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                />
              </svg>
              <span className="dashboard__engagement-value">{engagementRate}%</span>
            </div>
            <div className="dashboard__engagement-details">
              <div className="dashboard__engagement-stat">
                <span className="dashboard__engagement-dot dashboard__engagement-dot--likes" />
                <span>{t('video.like')}: {(totalViewsWeek * 0.12).toFixed(0)}</span>
              </div>
              <div className="dashboard__engagement-stat">
                <span className="dashboard__engagement-dot dashboard__engagement-dot--comments" />
                <span>{t('video.comments')}: {(totalViewsWeek * 0.03).toFixed(0)}</span>
              </div>
              <div className="dashboard__engagement-stat">
                <span className="dashboard__engagement-dot dashboard__engagement-dot--shares" />
                <span>{t('video.share')}: {(totalViewsWeek * 0.02).toFixed(0)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderCustomize = () => (
    <div className="dashboard__customize">
      <div className="dashboard__avatar-section">
        <label>{t('dashboard.profile_avatar')}</label>
        <div
          className="dashboard__avatar-preview"
          style={{ background: avatarBg || 'var(--accent-gradient)' }}
          aria-hidden="true"
        >
          <span>{userInitial}</span>
        </div>
        <div className="dashboard__avatar-input-row">
          <input
            type="color"
            value={avatarBg}
            onChange={(e) => { setAvatarBg(e.target.value); setSaved(false); }}
            aria-label={t('dashboard.avatar_color')}
          />
          <div className="dashboard__color-presets">
            {COLOR_PRESETS.map((color) => (
              <button
                key={color}
                className={`dashboard__color-preset ${avatarBg === color ? 'dashboard__color-preset--active' : ''}`}
                style={{ background: color }}
                onClick={() => { setAvatarBg(color); setSaved(false); }}
                aria-label={`${color}`}
                title={color}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="dashboard__field">
        <label htmlFor="channel-name">{t('dashboard.channel_name')}</label>
        <input
          id="channel-name"
          type="text"
          value={channelName}
          onChange={(e) => { setChannelName(e.target.value); setSaved(false); }}
          placeholder={t('dashboard.channel_name_placeholder')}
        />
      </div>

      <div className="dashboard__field">
        <label htmlFor="channel-desc">{t('dashboard.channel_desc')}</label>
        <textarea
          id="channel-desc"
          value={channelDesc}
          onChange={(e) => { setChannelDesc(e.target.value); setSaved(false); }}
          placeholder={t('dashboard.channel_desc_placeholder')}
        />
      </div>

      <button className="dashboard__btn dashboard__btn--save" onClick={handleSaveSettings}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          <path d={ICONS.check} />
        </svg>
        {t('dashboard.save_changes')}
      </button>

      {saved && (
        <div className="dashboard__saved-msg">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
            <path d={ICONS.check} />
          </svg>
          {t('dashboard.saved')}
        </div>
      )}
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview': return renderOverview();
      case 'videos': return renderVideos();
      case 'analytics': return renderAnalytics();
      case 'customize': return renderCustomize();
      default: return renderOverview();
    }
  };

  return (
    <div className="page dashboard" role="region" aria-label={t('dashboard.overview')}>
      <div className="dashboard__header">
        <h1>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" style={{ verticalAlign: 'middle', marginRight: 8 }} aria-hidden="true">
            <path d={ICONS.overview} />
          </svg>
          {t('dashboard.dashboard')} — {userName}
        </h1>
      </div>

      {/* Tabs */}
      <div className="dashboard__tabs" role="tablist" aria-label={t('dashboard.tabs')}>
        {TABS.map((tab) => (
          <button
            key={tab}
            role="tab"
            aria-selected={activeTab === tab}
            className={`dashboard__tab ${activeTab === tab ? 'dashboard__tab--active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d={ICONS[tab]} />
            </svg>
            <span>{t(`dashboard.${tab}`)}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div role="tabpanel" aria-labelledby={activeTab}>
        {renderTabContent()}
      </div>
    </div>
  );
};

export default CreatorDashboard;
