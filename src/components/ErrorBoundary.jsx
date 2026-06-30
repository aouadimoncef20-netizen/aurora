import React from 'react';
import i18n from '../i18n/i18n';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      const t = i18n.t.bind(i18n);
      return (
        <div className="page" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh', textAlign: 'center' }}>
          <svg viewBox="0 0 24 24" width="48" height="48" style={{ marginBottom: 16, color: 'var(--accent-2)' }} fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
          <h2 style={{ color: 'var(--text-primary)', margin: '0 0 6px', fontSize: 20 }}>{t('errors.error_boundary_title')}</h2>
          <p style={{ margin: '0 0 24px', fontSize: 14, color: 'var(--text-secondary)' }}>{this.state.error?.message || t('errors.error_boundary_message')}</p>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            style={{
              padding: '10px 28px',
              border: 'none',
              borderRadius: 100,
              background: 'linear-gradient(135deg, var(--accent-1), var(--accent-2))',
              color: '#fff',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {t('common.try_again')}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
