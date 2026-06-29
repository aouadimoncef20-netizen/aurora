import React, { createContext, useContext, useState, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [channelTarget, setChannelTarget] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toasts, setToasts] = useState([]);

  // Persisted state
  const [watchHistory, setWatchHistory] = useLocalStorage('aurora_history', []);
  const [likedVideos, setLikedVideos] = useLocalStorage('aurora_liked', []);
  const [savedVideos, setSavedVideos] = useLocalStorage('aurora_saved', []);
  const [subscribedChannels, setSubscribedChannels] = useLocalStorage('aurora_subbed', []);

  // Sidebar
  const toggleSidebar = useCallback(() => setSidebarOpen((p) => !p), []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  // Navigation
  const navigate = useCallback((page) => {
    setCurrentPage(page);
    if (page !== 'channel') setSelectedVideo(null);
    if (page !== 'channel') setChannelTarget(null);
    if (page === 'home') setSearchQuery('');
    closeSidebar();
  }, [closeSidebar]);

  const goHome = useCallback(() => {
    setCurrentPage('home');
    setSelectedVideo(null);
    setChannelTarget(null);
    setSearchQuery('');
  }, []);

  const playVideo = useCallback((video) => {
    setSelectedVideo(video);
    setCurrentPage('video');
    setChannelTarget(null);
    setWatchHistory((prev) => {
      const filtered = prev.filter((v) => v.id !== video.id);
      return [video, ...filtered].slice(0, 100);
    });
  }, [setWatchHistory]);

  const goBack = useCallback(() => {
    if (channelTarget) setChannelTarget(null);
    setSelectedVideo(null);
    setCurrentPage('home');
  }, [channelTarget]);

  const navigateToChannel = useCallback((video) => {
    setChannelTarget(video);
    setCurrentPage('channel');
  }, []);

  const search = useCallback((query) => {
    setSearchQuery(query);
    setSelectedVideo(null);
    setChannelTarget(null);
    setCurrentPage('home');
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
    currentPage, navigate, goHome,
    selectedVideo, playVideo, goBack,
    channelTarget, navigateToChannel,
    searchQuery, search,
    watchHistory, likedVideos, savedVideos, subscribedChannels,
    toggleLike, isLiked, toggleSave, isSaved,
    toggleSubscribe, isSubscribed,
    toasts, addToast, removeToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
