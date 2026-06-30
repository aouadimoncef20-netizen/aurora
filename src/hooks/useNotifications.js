import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'aurora_notifications';

const generateId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const getRelativeTime = (date) => {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return `${Math.floor(days / 7)}w ago`;
};

export function useNotifications() {
  const [notifications, setNotifications] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications)); } catch {}
  }, [notifications]);

  const addNotification = useCallback((type, message, { actorId, videoId } = {}) => {
    const n = {
      id: generateId(),
      type, message, time: new Date().toISOString(),
      read: false, actorId, videoId,
    };
    setNotifications((prev) => [n, ...prev].slice(0, 50));
    return n;
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const markRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const displayNotifications = notifications.map((n) => ({
    ...n,
    displayTime: getRelativeTime(n.time),
  }));

  return {
    notifications: displayNotifications,
    unreadCount,
    addNotification,
    markAllRead,
    markRead,
  };
}
