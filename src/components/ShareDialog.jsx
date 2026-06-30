import React, { useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../context/AppContext';
import './ShareDialog.css';

const ShareDialog = ({ video, onClose }) => {
  const { t } = useTranslation();
  const { addToast } = useApp();

  const url = `${window.location.origin}/watch/${video.id}`;
  const text = `Check out "${video.title}" on Aurora!`;

  // Close on Escape
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const copyLink = useCallback(() => {
    navigator.clipboard.writeText(url).then(() => {
      addToast(t('video.link_copied'), 'success');
      onClose();
    }).catch(() => {
      addToast('Failed to copy', 'info');
    });
  }, [url, addToast, onClose, t]);

  const webShare = useCallback(() => {
    if (navigator.share) {
      navigator.share({ title: video.title, text, url }).catch(() => {});
    } else {
      copyLink();
    }
  }, [video.title, text, url, copyLink]);

  const shareToTwitter = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank', 'noopener');
  };

  const shareToWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`, '_blank', 'noopener');
  };

  const shareToFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank', 'noopener');
  };

  const shareToEmail = () => {
    window.open(`mailto:?subject=${encodeURIComponent(video.title)}&body=${encodeURIComponent(text + '\n\n' + url)}`, '_blank');
  };

  // Embed code
  const embedCode = `<iframe src="${window.location.origin}/embed/${video.id}" width="560" height="315" frameborder="0" allowfullscreen></iframe>`;

  return (
    <div className="share-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog" aria-modal="true" aria-label={t('video.share')}
    >
      <div className="share-dialog">
        {/* Header */}
        <div className="share-header">
          <h2>{t('video.share')}</h2>
          <button className="share-close" onClick={onClose} aria-label={t('common.close')}>✕</button>
        </div>

        <p className="share-title">{video.title}</p>

        <div className="share-actions">
          {navigator.share && (
            <button onClick={webShare} className="share-btn-primary">{t('video.share')}</button>
          )}
          <button onClick={copyLink} className="share-btn-secondary">{t('video.copy_link')}</button>
        </div>

        <p className="share-label">{t('video.share_to')}</p>
        <div className="share-social">
          {[
            { label: 'Twitter', onClick: shareToTwitter, emoji: '🐦' },
            { label: 'WhatsApp', onClick: shareToWhatsApp, emoji: '💬' },
            { label: 'Facebook', onClick: shareToFacebook, emoji: '📘' },
            { label: 'Email', onClick: shareToEmail, emoji: '📧' },
          ].map((s) => (
            <button key={s.label} onClick={s.onClick} aria-label={`Share on ${s.label}`} className="share-social-btn">
              <span className="share-social-icon">{s.emoji}</span>
              <span>{s.label}</span>
            </button>
          ))}
        </div>

        <details className="share-embed">
          <summary className="share-embed-summary">{t('video.embed')}</summary>
          <textarea readOnly value={embedCode} onClick={(e) => e.target.select()} className="share-embed-textarea" />
        </details>
      </div>
    </div>
  );
};

export default ShareDialog;
