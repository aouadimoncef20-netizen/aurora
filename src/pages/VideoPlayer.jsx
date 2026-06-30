import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Comments from '../components/Comments';
import ShareDialog from '../components/ShareDialog';
import { useApp } from '../context/AppContext';
import './VideoPlayer.css';

const PLAYBACK_SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

const VideoPlayer = ({ video, relatedVideos }) => {
  const { t } = useTranslation();
  const {
    playVideo, navigateToChannel,
    isLiked, toggleLike, isSaved, toggleSave,
    isSubscribed, toggleSubscribe, addToast,
  } = useApp();
  const navigate = useNavigate();

  // Video state
  const videoRef = useRef(null);
  const progressRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef(null);

  // UI state
  const [activeTab, setActiveTab] = useState('info');
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [showShare, setShowShare] = useState(false);

  const liked = isLiked(video.id);
  const saved = isSaved(video.id);
  const subbed = isSubscribed(video.channelId);

  // Format time
  const formatTime = (t) => {
    if (!t || isNaN(t)) return '0:00';
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // Play/Pause
  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  }, []);

  // Seek
  const handleProgressClick = useCallback((e) => {
    const v = videoRef.current;
    const p = progressRef.current;
    if (!v || !p) return;
    const rect = p.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    v.currentTime = pos * duration;
  }, [duration]);

  // Volume
  const handleVolumeChange = useCallback((e) => {
    const v = videoRef.current;
    const val = parseFloat(e.target.value);
    v.volume = val;
    setVolume(val);
    setMuted(val === 0);
  }, []);

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  }, []);

  // Fullscreen
  const toggleFullscreen = useCallback(async () => {
    const el = videoRef.current?.parentElement;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {}
  }, []);

  // Picture in Picture
  const togglePiP = useCallback(async () => {
    const v = videoRef.current;
    if (!v) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await v.requestPictureInPicture();
      }
    } catch {}
  }, []);

  // Playback speed
  const setSpeed = useCallback((speed) => {
    const v = videoRef.current;
    if (!v) return;
    v.playbackRate = speed;
    setPlaybackRate(speed);
    setShowSpeedMenu(false);
    addToast(t('toast.speed', { speed }), 'info');
  }, [addToast, t]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      switch (e.key.toLowerCase()) {
        case ' ':
          e.preventDefault();
          togglePlay();
          break;
        case 'f':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'm':
          e.preventDefault();
          toggleMute();
          break;
        case 'arrowleft':
          e.preventDefault();
          if (videoRef.current) videoRef.current.currentTime = Math.max(0, currentTime - 10);
          break;
        case 'arrowright':
          e.preventDefault();
          if (videoRef.current) videoRef.current.currentTime = Math.min(duration, currentTime + 10);
          break;
        case 'arrowup':
          e.preventDefault();
          if (videoRef.current) {
            const newVol = Math.min(1, volume + 0.1);
            videoRef.current.volume = newVol;
            setVolume(newVol);
          }
          break;
        case 'arrowdown':
          e.preventDefault();
          if (videoRef.current) {
            const newVol = Math.max(0, volume - 0.1);
            videoRef.current.volume = newVol;
            setVolume(newVol);
          }
          break;
        case 'i':
          e.preventDefault();
          togglePiP();
          break;
        default: break;
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [togglePlay, toggleFullscreen, toggleMute, togglePiP, currentTime, duration, volume]);

  // Auto-hide controls
  const showControlsTemporarily = useCallback(() => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (playing) setShowControls(false);
    }, 3000);
  }, [playing]);

  // Add to watch history when video plays
  useEffect(() => {
    if (playing && video?.id) {
      // playVideo in context already adds to history
    }
  }, [playing, video?.id]);

  const handleLike = () => {
    toggleLike(video);
    addToast(liked ? t('errors.removed_from_likes') : t('errors.added_to_likes'), liked ? 'info' : 'success');
  };

  const handleSave = () => {
    toggleSave(video);
    addToast(saved ? t('errors.removed_from_saves') : t('errors.saved_for_later'), saved ? 'info' : 'success');
  };

  const handleSubscribe = () => {
    toggleSubscribe(video.channelId);
    addToast(subbed ? t('errors.unsubscribed') : t('errors.subscribed_to', { channel: video.channel }), 'success');
  };

  const handleChannel = () => navigateToChannel(video);

  const descLong = (video.description?.length || 0) > 120;

  // Video sources (try multiple formats)
  const videoSources = [
    video.videoUrl || 'https://www.w3schools.com/html/mov_bbb.mp4',
  ];

  return (
    <div className="player" role="region" aria-label="Video player">
      {/* Back + Title bar */}
      <div className="player__top-bar">
        <button
          id="back-btn"
          className="player__back"
          onClick={() => navigate(-1)}
          aria-label={t('player.go_back')}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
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
          {/* === REAL VIDEO PLAYER === */}
          <div
            className="player__screen"
            onMouseMove={showControlsTemporarily}
            onMouseEnter={() => setShowControls(true)}
            onMouseLeave={() => playing && setShowControls(false)}
          >
            <video
              ref={videoRef}
              className="player__video"
              src={videoSources[0]}
              onTimeUpdate={() => setCurrentTime(videoRef.current?.currentTime || 0)}
              onLoadedMetadata={() => setDuration(videoRef.current?.duration || 0)}
              onEnded={() => setPlaying(false)}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onClick={togglePlay}
              preload="metadata"
              playsInline
              aria-label={video.title}
            >
              Your browser does not support the video tag.
            </video>

            {/* Big play button (shown when paused) */}
            {!playing && (
              <div className="player__big-play" onClick={togglePlay} aria-label={t('player.play')}>
                <svg viewBox="0 0 24 24" width="60" height="60" fill="#fff" aria-hidden="true">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              </div>
            )}

            {/* Controls overlay */}
            <div className={`player__controls-overlay ${showControls ? '' : 'player__controls-hidden'}`}>
              {/* Progress bar */}
              <div
                ref={progressRef}
                className="player__progress"
                onClick={handleProgressClick}
                role="slider"
                aria-label={t('player.video_progress')}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={duration ? (currentTime / duration) * 100 : 0}
                tabIndex={0}
              >
                <div className="player__progress-track">
                  <div
                    className="player__progress-fill"
                    style={{ width: duration ? `${(currentTime / duration) * 100}%` : '0%' }}
                  />
                  <div
                    className="player__progress-thumb"
                    style={{ left: duration ? `${(currentTime / duration) * 100}%` : '0%' }}
                  />
                </div>
              </div>

              {/* Bottom controls */}
              <div className="player__bottom-controls">
                <div className="player__controls-left">
                  {/* Play/Pause */}
                  <button className="player__ctrl-btn" onClick={togglePlay} aria-label={playing ? t('player.pause') : t('player.play')}>
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="#fff" aria-hidden="true">
                      {playing
                        ? <><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></>
                        : <path d="M8 5v14l11-7z"/>
                      }
                    </svg>
                  </button>

                  {/* Time */}
                  <span className="player__time-text">{formatTime(currentTime)} / {formatTime(duration)}</span>

                  {/* Volume */}
                  <div
                    className="player__volume-wrap"
                    onMouseEnter={() => setShowVolumeSlider(true)}
                    onMouseLeave={() => setShowVolumeSlider(false)}
                  >
                    <button className="player__ctrl-btn" onClick={toggleMute} aria-label={muted ? t('player.unmute') : t('player.mute')}>
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="#fff" aria-hidden="true">
                        {muted || volume === 0 ? (
                          <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
                        ) : (
                          <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
                        )}
                      </svg>
                    </button>
                    {showVolumeSlider && (
                      <div className="player__volume-slider">
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={muted ? 0 : volume}
                          onChange={handleVolumeChange}
                          aria-label={t('player.volume')}
                          className="player__volume-input"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="player__controls-right">
                  {/* Speed */}
                  <div className="player__speed-wrap" onMouseLeave={() => setShowSpeedMenu(false)}>
                    <button
                      className="player__ctrl-btn player__speed-btn"
                      onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                      aria-label={`${t('player.speed')} ${playbackRate}x`}
                    >
                      {playbackRate}x
                    </button>
                    {showSpeedMenu && (
                      <div className="player__speed-menu" role="menu" aria-label={`${t('player.speed')} options`}>
                        {PLAYBACK_SPEEDS.map((speed) => (
                          <button
                            key={speed}
                            className={`player__speed-opt ${speed === playbackRate ? 'player__speed-opt--active' : ''}`}
                            onClick={() => setSpeed(speed)}
                            role="menuitem"
                            aria-label={`${speed}x speed`}
                          >
                            {speed}x
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Picture in Picture */}
                  <button className="player__ctrl-btn" onClick={togglePiP} aria-label={t('player.picture_in_picture')}>
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="#fff" aria-hidden="true">
                      <path d="M19 7h-8v6h8V7zm2-4H3c-1.1 0-2 .9-2 2v14c0 1.1.9 1.98 2 1.98h18c1.1 0 2-.88 2-1.98V5c0-1.1-.9-2-2-2zm0 16.01H3V4.98h18v14.03z"/>
                    </svg>
                  </button>

                  {/* Fullscreen */}
                  <button className="player__ctrl-btn" onClick={toggleFullscreen} aria-label={isFullscreen ? t('player.exit_fullscreen') : t('player.fullscreen')}>
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="#fff" aria-hidden="true">
                      {isFullscreen
                        ? <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/>
                        : <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
                      }
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Channel + Actions */}
          <div className="player__actions">
            <div className="player__channel" onClick={handleChannel} role="button" tabIndex={0} aria-label={`${video.channel} channel`} onKeyDown={(e) => { if (e.key === 'Enter') handleChannel(); }}>
              <div className="player__channel-avatar">
                <span>{video.channelAvatar || video.channel[0]}</span>
              </div>
              <div className="player__channel-info">
                <strong>
                  {video.channel}
                  {video.verified && (
                    <svg viewBox="0 0 24 24" width="14" height="14" style={{ marginLeft: 4 }} aria-label="Verified channel">
                      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="var(--accent-1)"/>
                    </svg>
                  )}
                </strong>
                <span>{video.views} {t('video.views')}</span>
              </div>
              <button
                className={`player__sub ${subbed ? 'player__sub--active' : ''}`}
                onClick={(e) => { e.stopPropagation(); handleSubscribe(); }}
                aria-label={subbed ? t('video.unsubscribe') : t('video.subscribe')}
              >
                {subbed ? t('video.subscribed') : t('video.subscribe')}
              </button>
            </div>

            <div className="player__buttons">
              <button className={`player__btn ${liked ? 'player__btn--liked' : ''}`} onClick={handleLike} aria-label={liked ? t('video.unlike') : t('video.like')}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                  {liked
                    ? <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                    : <path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z"/>
                  }
                </svg>
                <span>{video.views.replace('M', '').replace('K', '')}K</span>
              </button>
              <button className={`player__btn ${saved ? 'player__btn--saved' : ''}`} onClick={handleSave} aria-label={saved ? t('video.remove_save') : t('video.save')}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                  {saved
                    ? <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"/>
                    : <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2zm0 15l-5-2.18L7 18V5h10v13z"/>
                  }
                </svg>
              </button>
              <button className="player__btn" aria-label={t('video.share')} onClick={() => setShowShare(true)}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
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
              <button className="player__desc-toggle" onClick={() => setShowFullDesc(!showFullDesc)} aria-label={showFullDesc ? 'Show less' : 'Show more'}>
                {showFullDesc ? 'Show less' : '...more'}
              </button>
            )}
          </div>

          {/* Tabs: Info / Comments */}
          <div className="player__tabs" role="tablist" aria-label={t('accessibility.video_tabs')}>
            <button
              className={`player__tab ${activeTab === 'info' ? 'player__tab--active' : ''}`}
              onClick={() => setActiveTab('info')}
              role="tab"
              aria-selected={activeTab === 'info'}
            >
              {t('video.about')}
            </button>
            <button
              className={`player__tab ${activeTab === 'comments' ? 'player__tab--active' : ''}`}
              onClick={() => setActiveTab('comments')}
              role="tab"
              aria-selected={activeTab === 'comments'}
            >
              {t('video.comments')}
            </button>
          </div>

          {activeTab === 'comments' && <Comments videoId={video.id} />}
        </div>

        {/* Sidebar: Up Next */}
        <aside className="player__sidebar" aria-label={t('video.up_next')}>
          <h3 className="player__sidebar-title">{t('video.up_next')}</h3>
          <div className="player__related" role="list" aria-label={t('accessibility.related_videos')}>
            {relatedVideos
              .filter((v) => v.id !== video.id)
              .slice(0, 8)
              .map((v) => (
                <Link
                  key={v.id}
                  to={`/watch/${v.id}`}
                  className="player__related-item"
                  onClick={() => playVideo(v)}
                  role="listitem"
                  aria-label={`Play ${v.title}`}
                >
                  <div className="player__related-thumb">
                    <img src={v.thumbnail} alt={`${v.title} thumbnail`} loading="lazy" />
                    <span className="video-card__duration">{v.duration}</span>
                  </div>
                  <div className="player__related-info">
                    <h4>{v.title}</h4>
                    <p>{v.channel}</p>
                    <p>{v.views} · {v.timestamp}</p>
                  </div>
                </Link>
              ))}
          </div>
        </aside>
      </div>
      {showShare && <ShareDialog video={video} onClose={() => setShowShare(false)} />}
    </div>
  );
};

export default VideoPlayer;
