import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { supabase, isConfigured } from '../supabase/client';
import { videos as mockVideos, shorts, trendingVideos } from '../data/videos';
import { commentsData, defaultComments } from '../data/comments';
import { getBlob, createObjectURLFromBlob } from '../utils/blobStorage';

const SupabaseContext = createContext(null);

// ================================================================
// MOCK LOCALSTORAGE BACKEND — works without any external service
// ================================================================

const LS_PREFIX = 'aurora_';

const ls = {
  get(key) {
    try { return JSON.parse(localStorage.getItem(LS_PREFIX + key)); } catch { return null; }
  },
  set(key, val) { try { localStorage.setItem(LS_PREFIX + key, JSON.stringify(val)); } catch {} },
};

const generateId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const getTime = () => new Date().toISOString();
const timeAgo = (iso) => {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return `${Math.floor(d / 7)}w ago`;
};

// ================================================================
const allMockVideos = [...mockVideos, ...trendingVideos];

function MockBackend() {
  const getUsers = () => ls.get('mock_users') || [];
  const saveUsers = (u) => ls.set('mock_users', u);
  const getSession = () => ls.get('session');
  const saveSession = (s) => { if (s) ls.set('session', s); else localStorage.removeItem(LS_PREFIX + 'session'); };

  const getComments = (videoId) => ls.get(`comments_${videoId}`) || commentsData[videoId] || defaultComments;
  const saveComments = (videoId, data) => ls.set(`comments_${videoId}`, data);
  const getLikes = (userId) => ls.get(`likes_${userId}`) || [];
  const saveLikes = (userId, data) => ls.set(`likes_${userId}`, data);
  const getSaves = (userId) => ls.get(`saves_${userId}`) || [];
  const saveSaves = (userId, data) => ls.set(`saves_${userId}`, data);
  const getSubs = (userId) => ls.get(`subs_${userId}`) || [];
  const saveSubs = (userId, data) => ls.set(`subs_${userId}`, data);
  const getHistory = (userId) => ls.get(`history_${userId}`) || [];
  const saveHistory = (userId, data) => ls.set(`history_${userId}`, data);
  const getUploads = () => ls.get('uploads') || [];
  const saveUploads = (u) => ls.set('uploads', u);
  const getAllVideos = () => [...allMockVideos, ...getUploads()];

  return { getUsers, saveUsers, getSession, saveSession, getComments, saveComments, getLikes, saveLikes, getSaves, saveSaves, getSubs, saveSubs, getHistory, saveHistory, getUploads, saveUploads, getAllVideos };
}

export function SupabaseProvider({ children }) {
  const backendRef = useRef(new MockBackend());
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(!isConfigured);
  const [, forceUpdate] = useState(0);
  const rerender = () => forceUpdate(n => n + 1);

  // Init: restore session from localStorage
  useEffect(() => {
    if (isConfigured) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) { setUser(session.user); fetchProfile(session.user.id); }
        setLoading(false);
      });
      const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
        if (session?.user) { setUser(session.user); fetchProfile(session.user.id); }
        else { setUser(null); setProfile(null); }
      });
      return () => subscription?.unsubscribe();
    } else {
      // DEMO MODE: restore mock session
      const bk = backendRef.current;
      const session = bk.getSession();
      if (session) {
        const users = bk.getUsers();
        const found = users.find(u => u.id === session.userId);
        if (found) {
          setUser({ id: found.id, email: found.email, user_metadata: { display_name: found.displayName } });
          setProfile({ id: found.id, display_name: found.displayName, username: found.email?.split('@')[0], avatar_url: null, channel_description: '' });
        }
      }
      setLoading(false);
    }
  }, []);

  const fetchProfile = async (userId) => {
    if (isConfigured) {
      try {
        const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
        if (data) setProfile(data);
      } catch {}
    }
  };

  // ============ MOCK AUTH ============
  const signUp = useCallback(async (email, password, displayName) => {
    if (isConfigured) {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { display_name: displayName } } });
      return { data, error };
    }
    // DEMO MODE
    const bk = backendRef.current;
    const users = bk.getUsers();
    if (users.find(u => u.email === email)) return { error: { message: 'An account with this email already exists' } };
    const newUser = { id: generateId(), email, password, displayName: displayName || email.split('@')[0], createdAt: getTime() };
    bk.saveUsers([...users, newUser]);
    bk.saveSession({ userId: newUser.id });
    setUser({ id: newUser.id, email: newUser.email, user_metadata: { display_name: newUser.displayName } });
    setProfile({ id: newUser.id, display_name: newUser.displayName, username: email.split('@')[0], avatar_url: null, channel_description: '' });
    rerender();
    return { data: { user: newUser }, error: null };
  }, []);

  const signIn = useCallback(async (email, password) => {
    if (isConfigured) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      return { data, error };
    }
    // DEMO MODE
    const bk = backendRef.current;
    const users = bk.getUsers();
    const found = users.find(u => u.email === email && u.password === password);
    if (!found) return { error: { message: 'Invalid email or password' } };
    bk.saveSession({ userId: found.id });
    setUser({ id: found.id, email: found.email, user_metadata: { display_name: found.displayName } });
    setProfile({ id: found.id, display_name: found.displayName, username: email.split('@')[0], avatar_url: null, channel_description: '' });
    rerender();
    return { data: { user: found }, error: null };
  }, []);

  const signOut = useCallback(async () => {
    if (isConfigured) { await supabase.auth.signOut(); }
    else { backendRef.current.saveSession(null); }
    setUser(null); setProfile(null);
    rerender();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (isConfigured) return supabase.auth.signInWithOAuth({ provider: 'google' });
    return { error: { message: 'Google sign-in requires Supabase config. Use email instead.' } };
  }, []);

  // ============ DATA METHODS ============
  const getVideos = useCallback(async (opts = {}) => {
    const bk = backendRef.current;
    let list = bk.getAllVideos();
    if (opts.category && opts.category !== 'All') list = list.filter(v => v.category === opts.category);
    if (opts.search) { const q = opts.search.toLowerCase(); list = list.filter(v => v.title.toLowerCase().includes(q) || v.channel.toLowerCase().includes(q)); }
    return { data: list, error: null };
  }, []);

  const getVideo = useCallback(async (id) => {
    const bk = backendRef.current;
    const all = bk.getAllVideos();
    const found = all.find(v => String(v.id) === String(id));
    if (!found) return { data: null, error: { message: 'Not found' } };
    // Resolve blob URL from IndexedDB if this is a locally uploaded video
    let resolved = { ...found };
    if (found.hasLocalBlob && found.blobVideoId) {
      const blob = await getBlob(found.blobVideoId);
      if (blob) {
        resolved.videoUrl = createObjectURLFromBlob(blob);
      }
      if (found.blobThumbId) {
        const thumbBlob = await getBlob(found.blobThumbId);
        if (thumbBlob) {
          resolved.thumbnail = createObjectURLFromBlob(thumbBlob);
        }
      }
    }
    return { data: resolved, error: null };
  }, []);

  const getComments = useCallback(async (videoId) => {
    const bk = backendRef.current;
    return { data: bk.getComments(videoId), error: null };
  }, []);

  const getReplies = useCallback(async (commentId) => {
    // Replies are nested inside comments already
    return { data: [], error: null };
  }, []);

  const addComment = useCallback(async (videoId, text, parentId = null) => {
    if (!user) return { error: { message: 'Must be logged in' } };
    const bk = backendRef.current;
    const comments = bk.getComments(videoId);
    const newComment = {
      id: generateId(), author: profile?.display_name || user.email?.split('@')[0] || 'User',
      avatar: (profile?.display_name || 'U')[0].toUpperCase(),
      text, time: timeAgo(getTime()), likes: 0, isChannel: false,
      replies: [], videoId, parentId, userId: user.id, createdAt: getTime(),
    };
    if (parentId) {
      // Add as reply
      const updated = comments.map(c => {
        if (c.id === parentId) return { ...c, replies: [...(c.replies || []), { ...newComment, id: generateId() }] };
        return c;
      });
      bk.saveComments(videoId, updated);
    } else {
      bk.saveComments(videoId, [newComment, ...comments]);
    }
    rerender();
    return { data: newComment, error: null };
  }, [user, profile]);

  const updateComment = useCallback(async (commentId, text) => {
    if (!user) return { error: { message: 'Must be logged in' } };
    const bk = backendRef.current;
    // Search all comment stores
    const allVideoIds = [...new Set(bk.getAllVideos().map(v => v.id))];
    for (const vid of allVideoIds) {
      const comments = bk.getComments(vid);
      const updated = comments.map(c => {
        if (c.id === commentId && c.userId === user.id) return { ...c, text, edited: true };
        if (c.replies) {
          const newReplies = c.replies.map(r => r.id === commentId && r.userId === user.id ? { ...r, text, edited: true } : r);
          return { ...c, replies: newReplies };
        }
        return c;
      });
      if (JSON.stringify(updated) !== JSON.stringify(comments)) {
        bk.saveComments(vid, updated);
        rerender();
        return { data: { id: commentId, text }, error: null };
      }
    }
    return { error: { message: 'Comment not found' } };
  }, [user]);

  const deleteComment = useCallback(async (commentId) => {
    if (!user) return { error: { message: 'Must be logged in' } };
    const bk = backendRef.current;
    const allVideoIds = [...new Set(bk.getAllVideos().map(v => v.id))];
    for (const vid of allVideoIds) {
      const comments = bk.getComments(vid);
      const filtered = comments.filter(c => c.id !== commentId);
      const withFilteredReplies = filtered.map(c => ({
        ...c, replies: (c.replies || []).filter(r => r.id !== commentId)
      }));
      if (JSON.stringify(withFilteredReplies) !== JSON.stringify(comments)) {
        bk.saveComments(vid, withFilteredReplies);
        rerender();
        return { error: null };
      }
    }
    return { error: null };
  }, [user]);

  const likeComment = useCallback(async (commentId) => {
    if (!user) return { error: { message: 'Must be logged in' } };
    const bk = backendRef.current;
    const likedComments = bk.getLikes(`comment_${user.id}`);
    const alreadyLiked = likedComments.includes(commentId);
    const newLiked = alreadyLiked ? likedComments.filter(id => id !== commentId) : [...likedComments, commentId];
    bk.saveLikes(`comment_${user.id}`, newLiked);
    rerender();
    return { liked: !alreadyLiked };
  }, [user]);

  const toggleLike = useCallback(async (videoId) => {
    if (!user) return { error: { message: 'Must be logged in' } };
    const bk = backendRef.current;
    const liked = bk.getLikes(user.id);
    const already = liked.some(l => String(l) === String(videoId));
    bk.saveLikes(user.id, already ? liked.filter(l => String(l) !== String(videoId)) : [...liked, videoId]);
    rerender();
    return { liked: !already };
  }, [user]);

  const toggleSave = useCallback(async (videoId) => {
    if (!user) return { error: { message: 'Must be logged in' } };
    const bk = backendRef.current;
    const saved = bk.getSaves(user.id);
    const already = saved.some(s => String(s) === String(videoId));
    bk.saveSaves(user.id, already ? saved.filter(s => String(s) !== String(videoId)) : [...saved, videoId]);
    rerender();
    return { saved: !already };
  }, [user]);

  const toggleSubscribe = useCallback(async (channelId) => {
    if (!user) return { error: { message: 'Must be logged in' } };
    const bk = backendRef.current;
    const subs = bk.getSubs(user.id);
    const already = subs.includes(channelId);
    bk.saveSubs(user.id, already ? subs.filter(s => s !== channelId) : [...subs, channelId]);
    rerender();
    return { subscribed: !already };
  }, [user]);

  const addToHistory = useCallback(async (video) => {
    if (!user) return;
    const bk = backendRef.current;
    const history = bk.getHistory(user.id).filter(h => String(h.id) !== String(video.id));
    bk.saveHistory(user.id, [video, ...history].slice(0, 100));
    rerender();
  }, [user]);

  const getHistory = useCallback(async () => {
    if (!user) return { data: [] };
    const bk = backendRef.current;
    return { data: bk.getHistory(user.id) };
  }, [user]);

  const getUserLikes = useCallback(async () => {
    if (!user) return { data: [] };
    const bk = backendRef.current;
    const likedIds = bk.getLikes(user.id);
    const all = bk.getAllVideos();
    return { data: all.filter(v => likedIds.some(l => String(l) === String(v.id))) };
  }, [user]);

  const getUserSaves = useCallback(async () => {
    if (!user) return { data: [] };
    const bk = backendRef.current;
    const savedIds = bk.getSaves(user.id);
    const all = bk.getAllVideos();
    return { data: all.filter(v => savedIds.some(s => String(s) === String(v.id))) };
  }, [user]);

  const getSubscribedChannels = useCallback(async () => {
    if (!user) return { data: [] };
    const bk = backendRef.current;
    return { data: bk.getSubs(user.id) };
  }, [user]);

  const isLiked = useCallback(async (videoId) => {
    if (!user) return false;
    const bk = backendRef.current;
    return bk.getLikes(user.id).some(l => String(l) === String(videoId));
  }, [user]);

  const isSaved = useCallback(async (videoId) => {
    if (!user) return false;
    const bk = backendRef.current;
    return bk.getSaves(user.id).some(s => String(s) === String(videoId));
  }, [user]);

  const isSubscribed = useCallback(async (channelId) => {
    if (!user) return false;
    const bk = backendRef.current;
    return bk.getSubs(user.id).includes(channelId);
  }, [user]);

  // Upload video (stores locally in demo mode)
  const uploadVideo = useCallback(async (file, metadata) => {
    if (!user) return { error: { message: 'Must be logged in' } };
    const bk = backendRef.current;
    const newVideo = {
      id: 'upload_' + generateId(),
      title: metadata.title,
      channel: profile?.display_name || user.email?.split('@')[0],
      channelAvatar: (profile?.display_name || 'U')[0],
      channelId: user.id,
      views: '0',
      timestamp: 'Just now',
      duration: '0:00',
      thumbnail: metadata.thumbnail ? URL.createObjectURL(metadata.thumbnail) : 'https://picsum.photos/seed/upload/320/180',
      category: metadata.category || 'Entertainment',
      verified: false,
      description: metadata.description || '',
      videoUrl: URL.createObjectURL(file),
      isUpload: true,
      createdAt: getTime(),
    };
    const uploads = bk.getUploads();
    bk.saveUploads([newVideo, ...uploads]);
    rerender();
    return { data: newVideo, error: null };
  }, [user, profile]);

  const value = {
    user, profile, loading, demoMode, isConfigured,
    signUp, signIn, signOut, signInWithGoogle,
    getVideos, getVideo, getComments, getReplies, addComment,
    updateComment, deleteComment, likeComment,
    toggleLike, toggleSave, toggleSubscribe,
    addToHistory, getHistory, getUserLikes, getUserSaves, getSubscribedChannels,
    isLiked, isSaved, isSubscribed,
    uploadVideo,
  };

  return <SupabaseContext.Provider value={value}>{children}</SupabaseContext.Provider>;
}

export function useSupabase() {
  const ctx = useContext(SupabaseContext);
  if (!ctx) throw new Error('useSupabase must be used within SupabaseProvider');
  return ctx;
}

export default SupabaseContext;
