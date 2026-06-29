import React, { useState, useRef, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { videos, trendingVideos } from '../data/videos';
import './Header.css';

const Header = () => {
  const { search, playVideo, goHome, toggleSidebar } = useApp();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const inputRef = useRef(null);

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

  return (
    <header className="header">
      <div className="header__left">
        <button className="header__menu" onClick={toggleSidebar} aria-label="Menu">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
            <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
          </svg>
        </button>
        <div className="header__logo" onClick={goHome}>
          <div className="header__logo-icon">
            <svg viewBox="0 0 32 32" width="28" height="28" fill="none">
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
        </div>
      </div>

      <div className={`header__center ${showSearch ? 'header__center--open' : ''}`}>
        <form className="header__search" onSubmit={handleSubmit}>
          <svg className="header__search-icon" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
          </svg>
          <input
            ref={inputRef}
            type="text"
            className="header__search-input"
            placeholder="Search videos, channels..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 200)}
          />
          {query && (
            <button type="button" className="header__search-clear" onClick={() => setQuery('')}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
              </svg>
            </button>
          )}
        </form>

        {focused && results.length > 0 && (
          <div className="header__dropdown">
            {results.map((v) => (
              <div key={v.id} className="header__dropdown-item" onMouseDown={() => handleResultClick(v)}>
                <div className="header__dropdown-thumb">
                  <img src={v.thumbnail} alt={v.title} />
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
        <button className="header__action-btn header__search-trigger" onClick={() => setShowSearch(!showSearch)}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
          </svg>
        </button>
        <button className="header__action-btn" onClick={() => {}}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
            <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
          </svg>
        </button>
        <div className="header__avatar">
          <span>A</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
