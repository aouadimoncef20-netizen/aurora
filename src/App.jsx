import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import VideoPlayer from './pages/VideoPlayer';
import ChannelPage from './pages/ChannelPage';
import Explore from './pages/Explore';
import Library from './pages/Library';
import Profile from './pages/Profile';
import VideoCard from './components/VideoCard';
import Toast from './components/Toast';
import ErrorBoundary from './components/ErrorBoundary';
import { videos, shorts, trendingVideos } from './data/videos';
import './App.css';

function AppContent() {
  const {
    currentPage, selectedVideo, channelTarget, playVideo,
  } = useApp();

  const allVideos = [...videos, ...trendingVideos];

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'Escape' && currentPage === 'video') {
        document.getElementById('back-btn')?.click();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage]);

  const renderContent = () => {
    if (currentPage === 'video' && selectedVideo) {
      return <VideoPlayer video={selectedVideo} relatedVideos={allVideos} />;
    }

    if (currentPage === 'channel') {
      return <ChannelPage channelId={channelTarget?.channelId} />;
    }

    // Dedicated pages
    switch (currentPage) {
      case 'explore':
        return <Explore videos={allVideos} shorts={shorts} />;
      case 'library':
        return <Library />;
      case 'profile':
        return <Profile />;
      default: break;
    }

    // Sidebar section pages with filtered content
    const sectionPages = ['shorts', 'subscriptions', 'trending', 'music', 'gaming', 'news', 'sports', 'history', 'liked', 'saved'];
    if (sectionPages.includes(currentPage)) {
      let filtered = [];
      switch (currentPage) {
        case 'shorts':
          return (
            <div className="page">
              <h2 className="section-title">Shorts</h2>
              <div className="section-shorts-grid">
                {shorts.map((short) => (
                  <div key={short.id} className="section-short-card">
                    <img src={short.thumbnail} alt={short.title} />
                    <div className="section-short-info">
                      <h4>{short.title}</h4>
                      <p>{short.channel} · {short.views}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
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
        case 'history':
        case 'liked':
        case 'saved':
          return <Library section={currentPage} />;
        default:
          filtered = allVideos;
      }

      const title = currentPage.charAt(0).toUpperCase() + currentPage.slice(1);

      return (
        <div className="page">
          <div className="section-header">
            <h2>{title}</h2>
            <span className="section-count">{filtered.length}</span>
          </div>
          {filtered.length === 0 ? (
            <div className="home__empty">
              <svg viewBox="0 0 24 24" width="48" height="48" fill="var(--text-tertiary)">
                <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
              </svg>
              <h3>Nothing here yet</h3>
              <p>Videos will appear here as you explore</p>
            </div>
          ) : (
            <div className="home__grid">
              {filtered.map((video) => (
                <div key={video.id} onClick={() => playVideo(video)}>
                  <VideoCard video={video} />
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    // Default: Home
    return <Home videos={allVideos} />;
  };

  return (
    <div className="app">
      <Header />
      <div className="app__body">
        <Sidebar />
        <main className="app__main">
          <ErrorBoundary key={currentPage + (selectedVideo?.id || '')}>
            {renderContent()}
          </ErrorBoundary>
        </main>
      </div>
      <Toast />
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
