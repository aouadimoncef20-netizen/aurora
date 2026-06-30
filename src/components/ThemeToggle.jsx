import React, { useState, useEffect, useCallback } from 'react';
import './ThemeToggle.css';

const THEMES = [
  { key: 'dark', icon: '🌙', label: 'Dark' },
  { key: 'light', icon: '☀️', label: 'Light' },
  { key: 'system', icon: '💻', label: 'System' },
];

const LIGHT_THEME = {
  '--bg-primary': '#F5F5FA',
  '--bg-secondary': '#EBEBF0',
  '--bg-card': 'rgba(0, 0, 0, 0.03)',
  '--bg-card-hover': 'rgba(0, 0, 0, 0.06)',
  '--bg-glass': 'rgba(0, 0, 0, 0.04)',
  '--border-glass': 'rgba(0, 0, 0, 0.08)',
  '--border-glass-hover': 'rgba(0, 0, 0, 0.15)',
  '--text-primary': '#1A1A2E',
  '--text-secondary': '#555570',
  '--text-tertiary': '#8A8AA0',
  '--glow-purple': 'rgba(108, 92, 231, 0.15)',
  '--glow-pink': 'rgba(253, 121, 168, 0.1)',
  '--glow-cyan': 'rgba(0, 206, 201, 0.08)',
};

const DARK_THEME = {
  '--bg-primary': '#08080F',
  '--bg-secondary': '#0D0D1A',
  '--bg-card': 'rgba(255, 255, 255, 0.04)',
  '--bg-card-hover': 'rgba(255, 255, 255, 0.07)',
  '--bg-glass': 'rgba(255, 255, 255, 0.05)',
  '--border-glass': 'rgba(255, 255, 255, 0.06)',
  '--border-glass-hover': 'rgba(255, 255, 255, 0.12)',
  '--text-primary': '#F0F0F5',
  '--text-secondary': '#8888A0',
  '--text-tertiary': '#5C5C78',
  '--glow-purple': 'rgba(108, 92, 231, 0.25)',
  '--glow-pink': 'rgba(253, 121, 168, 0.2)',
  '--glow-cyan': 'rgba(0, 206, 201, 0.15)',
};

const getSystemTheme = () => {
  return window.matchMedia('(prefers-color-scheme: light)').matches ? LIGHT_THEME : DARK_THEME;
};

const ThemeToggle = () => {
  const [theme, setTheme] = useState(() => localStorage.getItem('aurora_theme') || 'dark');
  const [open, setOpen] = useState(false);

  const applyTheme = useCallback((themeKey) => {
    const vars = themeKey === 'system' ? getSystemTheme() : themeKey === 'light' ? LIGHT_THEME : DARK_THEME;
    const root = document.documentElement;
    Object.entries(vars).forEach(([key, value]) => root.style.setProperty(key, value));
  }, []);

  useEffect(() => { applyTheme(theme); }, [theme, applyTheme]);

  useEffect(() => {
    if (theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const handler = () => applyTheme('system');
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [theme, applyTheme]);

  const handleThemeChange = (key) => {
    localStorage.setItem('aurora_theme', key);
    setTheme(key);
    setOpen(false);
  };

  const currentTheme = THEMES.find((t) => t.key === theme) || THEMES[0];

  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (!e.target.closest('.theme-wrapper')) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <div className="theme-wrapper">
      <button
        className="header__action-btn theme-btn"
        onClick={() => setOpen(!open)}
        aria-label={`Theme: ${currentTheme.label}`}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        {currentTheme.icon}
      </button>
      {open && (
        <div className="theme-dropdown" role="listbox" aria-label="Select theme">
          {THEMES.map((t) => (
            <button
              key={t.key}
              onClick={() => handleThemeChange(t.key)}
              role="option"
              aria-selected={t.key === theme}
              className={`theme-option ${t.key === theme ? 'theme-option--active' : ''}`}
            >
              <span className="theme-option-icon">{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ThemeToggle;
