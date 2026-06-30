import React from 'react';
import { useTranslation } from 'react-i18next';

const LoadingFallback = () => {
  const { t } = useTranslation();
  return (
    <div className="page" style={{ paddingTop: 40 }} role="status" aria-label={t('common.loading')}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Skeleton hero */}
        <div className="hero__skeleton" style={{ margin: 0 }}>
          <div className="hero__sk-media sk-pulse" />
          <div className="hero__sk-info">
            <div className="sk-pulse" style={{ width: 100, height: 14, borderRadius: 4, background: 'var(--bg-secondary)' }} />
            <div className="sk-pulse" style={{ width: '80%', height: 24, borderRadius: 6, background: 'var(--bg-secondary)' }} />
            <div className="sk-pulse" style={{ width: '50%', height: 24, borderRadius: 6, background: 'var(--bg-secondary)' }} />
          </div>
        </div>
        {/* Skeleton grid */}
        <div className="home__grid" style={{ paddingTop: 16 }}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i}>
              <div className="sk-pulse" style={{ width: '100%', aspectRatio: '16/9', borderRadius: 14, background: 'var(--bg-secondary)', marginBottom: 10 }} />
              <div className="sk-pulse" style={{ width: '70%', height: 14, borderRadius: 4, background: 'var(--bg-secondary)', marginBottom: 6 }} />
              <div className="sk-pulse" style={{ width: '40%', height: 12, borderRadius: 4, background: 'var(--bg-secondary)' }} />
            </div>
          ))}
        </div>
      </div>
      <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)' }}>
        {t('common.loading')}...
      </span>
    </div>
  );
};

export default LoadingFallback;
