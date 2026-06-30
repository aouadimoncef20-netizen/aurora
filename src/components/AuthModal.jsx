import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSupabase } from '../context/SupabaseContext';
import './AuthModal.css';

const AuthModal = ({ onClose }) => {
  const { t } = useTranslation();
  const { signIn, signUp, signInWithGoogle } = useSupabase();
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup' | 'confirm'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password) {
      setError(t('auth.fill_fields'));
      return;
    }
    if (password.length < 6) {
      setError(t('auth.password_length'));
      return;
    }

    if (mode === 'signup') {
      const { error: err } = await signUp(email, password, displayName);
      if (err) {
        setError(err.message);
      } else {
        setSuccess(t('auth.check_email'));
        setMode('confirm');
      }
    } else {
      const { error: err } = await signIn(email, password);
      if (err) {
        setError(err.message);
      } else {
        onClose();
      }
    }
  };

  const handleGoogle = async () => {
    setError('');
    const { error: err } = await signInWithGoogle();
    if (err) setError(err.message);
  };

  return (
    <div className="auth-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog" aria-modal="true" aria-label={mode === 'signin' ? t('auth.sign_in') : t('auth.sign_up')}>
      <div className="auth-dialog">
        <button className="auth-close" onClick={onClose} aria-label={t('common.close')}>✕</button>

        <div className="auth-logo">
          <div className="auth-logo-icon">A</div>
          <h2>{mode === 'signin' ? t('auth.welcome_back') : t('auth.join_aurora')}</h2>
          <p>{mode === 'signin' ? t('auth.sign_in_to_continue') : t('auth.create_account')}</p>
        </div>

        <button className="auth-google-btn" onClick={handleGoogle}>
          <span style={{ fontSize: 18 }}>G</span>
          {t('auth.continue_with_google')}
        </button>

        <div className="auth-divider">
          <div className="auth-divider-line" />
          <span className="auth-divider-text">{t('auth.or')}</span>
          <div className="auth-divider-line" />
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <input type="text" placeholder={t('auth.display_name')} value={displayName}
              onChange={(e) => setDisplayName(e.target.value)} className="auth-input" aria-label={t('auth.display_name')} />
          )}
          <input type="email" placeholder={t('auth.email')} value={email}
            onChange={(e) => setEmail(e.target.value)} className="auth-input" aria-label={t('auth.email')} autoComplete="email" />
          <input type="password" placeholder={t('auth.password')} value={password}
            onChange={(e) => setPassword(e.target.value)} className="auth-input" style={{ marginBottom: 16 }}
            aria-label={t('auth.password')} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />

          {error && <p className="auth-error">{error}</p>}
          {success && <p className="auth-success">{success}</p>}

          <button type="submit" className="auth-submit">
            {mode === 'signin' ? t('auth.sign_in') : t('auth.sign_up')}
          </button>
        </form>

        <p className="auth-toggle">
          {mode === 'signin' ? t('auth.no_account') : t('auth.has_account')}{' '}
          <button className="auth-toggle-btn" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); setSuccess(''); }}>
            {mode === 'signin' ? t('auth.sign_up') : t('auth.sign_in')}
          </button>
        </p>
      </div>
    </div>
  );
};

export default AuthModal;
