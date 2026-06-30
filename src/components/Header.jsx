import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useApp } from '../context/AppContext';
import { useSupabase } from '../context/SupabaseContext';
import { videos, trendingVideos } from '../data/videos';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeToggle from './ThemeToggle';
import AuthModal from './AuthModal';
import NotificationDropdown from './NotificationDropdown';
import './Header.css';

const Header = () => {
  const { t } = useTranslation();
  const { search, playVideo, goHome, toggleSidebar } = useApp();
  const { user, profile, signOut } = useSupabase();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const inputRef = useRef(null);
  const menuRef = useRef(null);
  const notifRef = useRef(null);

  const allVideos = [...videos, ...trendingVideos];
  const results = query.trim()
    ? allVideos.filter(
        (v) =>
          v.title.toLowerCase().includes(query.toLowerCase()) ||
          v.channel.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 5)
    : [];

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    if (query.trim()) {
      search(query);
      setFocused(false);
      setShowSearch(false);
    }
  }, [query, search]);

  const handleResultClick = useCallback((video) => {
    setQuery('');
    setFocused(false);
    setShowSearch(false);
    playVideo(video);
  }, [playVideo]);

  const handleClear = useCallback(() => {
    setQuery('');
    inputRef.current?.focus();
  }, []);

  // Close notification dropdown on outside click
  useEffect(() => {
    if (!showNotif) return;
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showNotif]);

  // Close user menu on outside click
  useEffect(() => {
    if (!showUserMenu) return;
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showUserMenu]);

  const userName = profile?.display_name || user?.email?.split('@')[0] || 'User';
  const userInitial = userName[0].toUpperCase();

  return (
    <header className="header" role="banner" aria-label={t('accessibility.site_header')}>
      <div className="header__left">
        <button
          className="header__menu"
          onClick={toggleSidebar}
          aria-label={t('accessibility.toggle_menu')}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
            <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
          </svg>
        </button>
        <Link to="/" className="header__logo" onClick={goHome} aria-label={t('accessibility.go_home')}>
          <div className="header__logo-icon">
            <svg viewBox="0 0 32 32" width="28" height="28" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="logoG" x1="0" y1="0" x2="32" y2="32">
                  <stop offset="0%" stopColor="#6C5CE7" />
                  <stop offset="50%" stopColor="#FD79A8" />
                  <stop offset="100%" stopColor="#00CEC9" />
                </linearGradient>
              </defs>
              <path d="M16 2L2 9v14l14 7 14-7V9L16 2z" fill="url(#logoG)" opacity="0.9" />
              <path d="M16 6L6 11v10l10 5 10-5V11L16 6z" fill="url(#logoG)" />
              <polygon points="14,12 14,20 21,16" fill="#08080F" />
            </svg>
          </div>
          <span className="header__logo-text">Aurora</span>
        </Link>
      </div>

      <div className={`header__center ${showSearch ? 'header__center--open' : ''}`} role="search" aria-label="Search videos">
        <form className="header__search" onSubmit={handleSubmit} role="search">
          <svg className="header__search-icon" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
          </svg>
          <input
            ref={inputRef}
            type="search"
            className="header__search-input"
            placeholder={t('player.search_videos')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 200)}
            aria-label={t('accessibility.search_videos_channels')}
            aria-expanded={focused && results.length > 0}
            aria-controls="search-results"
            autoComplete="off"
          />
          {query && (
            <button type="button" className="header__search-clear" onClick={handleClear} aria-label={t('accessibility.clear_search')}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
              </svg>
            </button>
          )}
        </form>

        {focused && results.length > 0 && (
          <div className="header__dropdown" id="search-results" role="listbox" aria-label={t('accessibility.search_suggestions')}>
            {results.map((v) => (
              <div
                key={v.id}
                className="header__dropdown-item"
                onMouseDown={() => handleResultClick(v)}
                role="option"
                aria-selected={false}
              >
                <div className="header__dropdown-thumb">
                  <img src={v.thumbnail} alt={v.title} loading="lazy" />
                </div>
                <div className="header__dropdown-info">
                  <div className="header__dropdown-title">{v.title}</div>
                  <div className="header__dropdown-channel">{v.channel} · {v.views}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="header__right">
        <button
          className="header__action-btn header__search-trigger"
          onClick={() => setShowSearch(!showSearch)}
          aria-label={showSearch ? t('accessibility.close_search') : t('accessibility.open_search')}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
            <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
          </svg>
        </button>
        <LanguageSwitcher />
        <ThemeToggle />
        <div ref={notifRef} style={{ position: 'relative' }}>
          <button className="header__action-btn" onClick={() => setShowNotif(!showNotif)} aria-label={t('accessibility.notifications')} aria-expanded={showNotif}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
              <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
            </svg>
          </button>
          {showNotif && <NotificationDropdown onClose={() => setShowNotif(false)} />}
        </div>
        {user ? (
          <div ref={menuRef} style={{ position: 'relative' }}>
            <button
              className="header__avatar"
              onClick={() => setShowUserMenu(!showUserMenu)}
              aria-label={t('accessibility.go_profile')}
              aria-expanded={showUserMenu}
              aria-haspopup="menu"
            >
              <span>{userInitial}</span>
            </button>
            {showUserMenu && (
              <div
                style={{
                  position: 'absolute', top: 'calc(100% + 6px)', right: 0, zIndex: 100,
                  background: 'rgba(18,18,42,0.98)', backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-md)',
                  overflow: 'hidden', minWidth: 180,
                  boxShadow: '0 16px 48px rgba(0,0,0,0.6)',
                  animation: 'drop-in 0.15s ease-out',
                }}
                role="menu"
                aria-label="User menu"
              >
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-glass)' }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{userName}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{user.email}</div>
                </div>
                <Link to="/profile" className="header__dropdown-item"
                  style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', color: 'var(--text-secondary)', fontSize: 13 }}
                  onClick={() => setShowUserMenu(false)}
                  role="menuitem"
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
                  {t('navigation.profile')}
                </Link>
                <Link to="/settings" className="header__dropdown-item"
                  style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', color: 'var(--text-secondary)', fontSize: 13 }}
                  onClick={() => setShowUserMenu(false)}
                  role="menuitem"
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>
                  {t('navigation.settings')}
                </Link>
                <div style={{ borderTop: '1px solid var(--border-glass)' }}>
                  <button
                    onClick={() => { signOut(); setShowUserMenu(false); }}
                    style={{
                      width: '100%', padding: '10px 16px', border: 'none', background: 'none',
                      color: '#FF6584', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
                      display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left',
                    }}
                    role="menuitem"
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/></svg>
                    {t('auth.sign_out')}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => setShowAuth(true)}
            className="header__action-btn"
            style={{
              padding: '8px 18px', borderRadius: 100, border: '1px solid var(--border-glass)',
              background: 'var(--accent-gradient)', color: '#fff', fontSize: 13, fontWeight: 600,
              cursor: 'pointer', fontFamily: 'inherit', width: 'auto', lineHeight: 'normal',
            }}
            aria-label={t('auth.sign_in')}
          >
            {t('auth.sign_in')}
          </button>
        )}
      </div>
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </header>
  );
};

export default Header;
