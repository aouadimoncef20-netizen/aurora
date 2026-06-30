import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useSupabase } from '../context/SupabaseContext';
import './NotificationDropdown.css';

const sampleNotifications = [
  { id: 'n1', type: 'like', message: 'Sarah Chen liked your video', time: '2m ago', read: false },
  { id: 'n2', type: 'comment', message: 'Marcus Webb commented: "Great tutorial!"', time: '15m ago', read: false },
  { id: 'n3', type: 'subscribe', message: 'Alex Rivera subscribed to you', time: '1h ago', read: false },
  { id: 'n4', type: 'reply', message: 'CodeMaster Pro replied to your comment', time: '3h ago', read: true },
  { id: 'n5', type: 'like', message: 'Priya Patel liked your video', time: '5h ago', read: true },
];

const typeIcons = {
  like: '❤️', comment: '💬', subscribe: '🔔', reply: '↩️',
};

const NotificationDropdown = ({ onClose }) => {
  const { t } = useTranslation();
  const { user } = useSupabase();
  const [notifications, setNotifications] = useState(sampleNotifications);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div ref={ref} className="notif-dropdown" role="menu" aria-label={t('accessibility.notifications')}>
      <div className="notif-header">
        <div className="notif-header-title">
          <span>{t('accessibility.notifications')}</span>
          {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="notif-mark-read">{t('common.mark_all_read')}</button>
        )}
      </div>

      <div className="notif-list">
        {notifications.length === 0 ? (
          <div className="notif-empty">
            <span className="notif-empty-icon">🔔</span>
            <p>{t('common.no_notifications')}</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`notif-item ${!n.read ? 'notif-item--unread' : ''}`}
            >
              <span className="notif-icon">{typeIcons[n.type] || '📌'}</span>
              <div className="notif-body">
                <p className="notif-message">{n.message}</p>
                <p className="notif-time">{n.time}</p>
              </div>
              {!n.read && <span className="notif-dot" />}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationDropdown;
