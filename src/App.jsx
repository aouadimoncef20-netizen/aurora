import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, useNavigate, useParams, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AppProvider, useApp } from './context/AppContext';
import { SupabaseProvider, useSupabase } from './context/SupabaseContext';
import { I18nProvider } from './i18n/i18nProvider';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import BottomNav from './components/BottomNav';
import CookieConsent from './components/CookieConsent';
import Toast from './components/Toast';
import ErrorBoundary from './components/ErrorBoundary';
import LoadingFallback from './components/LoadingFallback';
import SkipLink from './components/SkipLink';
import { videos, shorts, trendingVideos } from './data/videos';
import './App.css';

// Lazy-loaded pages for code splitting
const Home = lazy(() => import('./pages/Home'));
const VideoPlayer = lazy(() => import('./pages/VideoPlayer'));
const ChannelPage = lazy(() => import('./pages/ChannelPage'));
const Explore = lazy(() => import('./pages/Explore'));
const Library = lazy(() => import('./pages/Library'));
const Profile = lazy(() => import('./pages/Profile'));
const SectionPage = lazy(() => import('./pages/SectionPage'));
const Settings = lazy(() => import('./pages/Settings'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const Upload = lazy(() => import('./pages/Upload'));
const CreatorDashboard = lazy(() => import('./pages/CreatorDashboard'));
const DMCA = lazy(() => import('./pages/DMCA'));

const allVideos = [...videos, ...trendingVideos];

// Map URL paths to page names for context sync
const pathToPage = {
  '/': 'home', '/explore': 'explore',
  '/library': 'library', '/profile': 'profile',
  '/upload': 'upload',
  '/shorts': 'shorts', '/subscriptions': 'subscriptions',
  '/trending': 'trending', '/music': 'music',
  '/gaming': 'gaming', '/news': 'news', '/sports': 'sports',
};

// Route components
function HomeRoute() {
  const { searchQuery } = useApp();
  return <Home videos={allVideos} />;
}

function VideoRoute() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { getVideo } = useSupabase();
  const [video, setVideo] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => {
    let cancelled = false;
    const found = allVideos.find((v) => String(v.id) === id);
    if (!found) { setLoading(false); return; }
    // For local blob videos, resolve the blob URL async
    if (found.hasLocalBlob) {
      getVideo(id).then((res) => { if (!cancelled) { setVideo(res.data); setLoading(false); } });
    } else {
      setVideo(found); setLoading(false);
    }
    return () => { cancelled = true; };
  }, [id, getVideo]);
  if (loading) return <LoadingFallback />;
  if (!video) {
    return (
      <div className="page" style={{ textAlign: 'center', paddingTop: 80 }}>
        <h2>{t('errors.video_not_found_title')}</h2>
        <p style={{ color: 'var(--text-secondary)' }}>{t('errors.video_not_found_message')}</p>
      </div>
    );
  }
  return <VideoPlayer video={video} relatedVideos={allVideos} />;
}

function ChannelRoute() {
  const { channelId } = useParams();
  return <ChannelPage channelId={channelId} />;
}

function ExploreRoute() {
  return <Explore videos={allVideos} shorts={shorts} />;
}

function LibraryRoute() {
  const { section } = useParams();
  return <Library section={section || 'history'} />;
}

function SectionRoute() {
  const { type } = useParams();
  return <SectionPage type={type} allVideos={allVideos} shorts={shorts} trendingVideos={trendingVideos} />;
}

function ProfileRoute() {
  return <Profile />;
}

function NotFound() {
  const { t } = useTranslation();
  return (
    <div className="page" style={{ textAlign: 'center', paddingTop: 100 }}>
      <svg viewBox="0 0 24 24" width="64" height="64" fill="var(--text-tertiary)" style={{ marginBottom: 16 }} aria-hidden="true">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
      </svg>
      <h1 style={{ fontSize: 28, margin: '0 0 8px' }}>{t('errors.not_found_title')}</h1>
      <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
        {t('errors.not_found_message')}
      </p>
    </div>
  );
}

function AppContent() {
  const { currentPage, selectedVideo, setCurrentPage, setNavigate } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  // Sync react-router navigation with context
  useEffect(() => {
    setNavigate(navigate);
  }, [navigate, setNavigate]);

  // Sync location changes to context page state
  useEffect(() => {
    const path = location.pathname;
    if (path.startsWith('/watch/')) {
      setCurrentPage('video');
    } else if (path.startsWith('/channel/')) {
      setCurrentPage('channel');
    } else if (path.startsWith('/library/')) {
      setCurrentPage('library');
    } else if (pathToPage[path]) {
      setCurrentPage(pathToPage[path]);
    } else {
      // Section pages (shorts, trending, etc.)
      const section = path.replace('/', '');
      if (section) setCurrentPage(section);
    }
  }, [location, setCurrentPage]);

  // Keyboard shortcut: Escape goes back
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'Escape' && currentPage === 'video') {
        navigate(-1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage, navigate]);

  return (
    <div className="app">
      <SkipLink />
      <Header />
      <div className="app__body">
        <Sidebar />
        <main className="app__main" id="main-content" role="main">
          <ErrorBoundary key={location.pathname + (selectedVideo?.id || '')}>
            <Suspense fallback={<LoadingFallback />}>
              <Routes>
                <Route path="/" element={<HomeRoute />} />
                <Route path="/watch/:id" element={<VideoRoute />} />
                <Route path="/channel/:channelId" element={<ChannelRoute />} />
                <Route path="/explore" element={<ExploreRoute />} />
                <Route path="/library" element={<LibraryRoute />} />
                <Route path="/library/:section" element={<LibraryRoute />} />
                <Route path="/profile" element={<ProfileRoute />} />
                <Route path="/upload" element={<Upload />} />
                <Route path="/dashboard" element={<CreatorDashboard />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/dmca" element={<DMCA />} />
                <Route path="/:type" element={<SectionRoute />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
      <Toast />
      <CookieConsent />
      <BottomNav />
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <SupabaseProvider>
        <I18nProvider>
          <AppContent />
        </I18nProvider>
      </SupabaseProvider>
    </AppProvider>
  );
}

export default App;
