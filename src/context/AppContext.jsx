import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [channelTarget, setChannelTarget] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toasts, setToasts] = useState([]);

  // Store a reference to react-router's navigate function (set from AppContent)
  const navigateRef = useRef(null);

  const setNavigate = useCallback((fn) => {
    navigateRef.current = fn;
  }, []);

  // Persisted state
  const [watchHistory, setWatchHistory] = useLocalStorage('aurora_history', []);
  const [likedVideos, setLikedVideos] = useLocalStorage('aurora_liked', []);
  const [savedVideos, setSavedVideos] = useLocalStorage('aurora_saved', []);
  const [subscribedChannels, setSubscribedChannels] = useLocalStorage('aurora_subbed', []);

  // Sidebar
  const toggleSidebar = useCallback(() => setSidebarOpen((p) => !p), []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  // Page name helpers
  const pageNames = {
    '': 'home', '/': 'home',
    'home': 'home', 'explore': 'explore',
    'library': 'library', 'profile': 'profile',
    'upload': 'upload',
    'shorts': 'shorts', 'subscriptions': 'subscriptions',
    'trending': 'trending', 'music': 'music',
    'gaming': 'gaming', 'news': 'news', 'sports': 'sports',
    'history': 'history', 'liked': 'liked', 'saved': 'saved',
  };

  // Navigation — uses react-router when available, falls back to state
  const navigate = useCallback((page) => {
    setCurrentPage(page);
    if (page !== 'channel') {
      setSelectedVideo(null);
      setChannelTarget(null);
    }
    if (page === 'home') setSearchQuery('');
    closeSidebar();

    // Also use react-router if available
    if (navigateRef.current) {
      const routeMap = {
        home: '/', explore: '/explore',
        library: '/library', profile: '/profile',
        upload: '/upload',
        shorts: '/shorts', subscriptions: '/subscriptions',
        trending: '/trending', music: '/music',
        gaming: '/gaming', news: '/news', sports: '/sports',
        history: '/library/history', liked: '/library/liked', saved: '/library/saved',
      };
      const path = routeMap[page];
      if (path) navigateRef.current(path);
    }
  }, [closeSidebar]);

  const goHome = useCallback(() => {
    setCurrentPage('home');
    setSelectedVideo(null);
    setChannelTarget(null);
    setSearchQuery('');
    if (navigateRef.current) navigateRef.current('/');
  }, []);

  const playVideo = useCallback((video) => {
    setSelectedVideo(video);
    setCurrentPage('video');
    setChannelTarget(null);
    setWatchHistory((prev) => {
      const filtered = prev.filter((v) => v.id !== video.id);
      return [video, ...filtered].slice(0, 100);
    });
    if (navigateRef.current) navigateRef.current(`/watch/${video.id}`);
  }, [setWatchHistory]);

  const goBack = useCallback(() => {
    if (channelTarget) setChannelTarget(null);
    setSelectedVideo(null);
    setCurrentPage('home');
    if (navigateRef.current) navigateRef.current('/');
  }, [channelTarget]);

  const navigateToChannel = useCallback((video) => {
    setChannelTarget(video);
    setCurrentPage('channel');
    if (navigateRef.current) navigateRef.current(`/channel/${video.channelId}`);
  }, []);

  const search = useCallback((query) => {
    setSearchQuery(query);
    setSelectedVideo(null);
    setChannelTarget(null);
    setCurrentPage('home');
    if (navigateRef.current) navigateRef.current('/');
  }, []);

  // Likes
  const toggleLike = useCallback((video) => {
    setLikedVideos((prev) => {
      const exists = prev.some((v) => v.id === video.id);
      return exists ? prev.filter((v) => v.id !== video.id) : [video, ...prev];
    });
  }, [setLikedVideos]);

  const isLiked = useCallback((id) => likedVideos.some((v) => v.id === id), [likedVideos]);

  // Saves
  const toggleSave = useCallback((video) => {
    setSavedVideos((prev) => {
      const exists = prev.some((v) => v.id === video.id);
      return exists ? prev.filter((v) => v.id !== video.id) : [video, ...prev];
    });
  }, [setSavedVideos]);

  const isSaved = useCallback((id) => savedVideos.some((v) => v.id === id), [savedVideos]);

  // Subscriptions
  const toggleSubscribe = useCallback((channelId) => {
    setSubscribedChannels((prev) =>
      prev.includes(channelId) ? prev.filter((c) => c !== channelId) : [...prev, channelId]
    );
  }, [setSubscribedChannels]);

  const isSubscribed = useCallback((channelId) => subscribedChannels.includes(channelId), [subscribedChannels]);

  // Toasts
  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const value = {
    sidebarOpen, toggleSidebar, closeSidebar,
    currentPage, setCurrentPage, navigate, goHome,
    selectedVideo, playVideo, goBack,
    channelTarget, navigateToChannel,
    searchQuery, search,
    watchHistory, likedVideos, savedVideos, subscribedChannels,
    toggleLike, isLiked, toggleSave, isSaved,
    toggleSubscribe, isSubscribed,
    toasts, addToast, removeToast,
    setNavigate,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
