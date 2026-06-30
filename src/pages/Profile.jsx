import React from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../context/AppContext';
import { useSupabase } from '../context/SupabaseContext';
import VideoCard from '../components/VideoCard';
import AuthModal from '../components/AuthModal';
import './Profile.css';

const Profile = () => {
  const { t } = useTranslation();
  const { likedVideos, savedVideos, watchHistory } = useApp();
  const { user, profile } = useSupabase();
  const [showAuth, setShowAuth] = React.useState(false);

  const userName = profile?.display_name || user?.email?.split('@')[0] || 'Explorer';
  const userInitial = userName[0].toUpperCase();

  // Not logged in — show sign-in prompt
  if (!user) {
    return (
      <div className="page profile" role="region" aria-label={t('accessibility.user_profile')}>
        <div className="profile__card" style={{ textAlign: 'center', padding: '40px 24px', flexDirection: 'column', alignItems: 'center' }}>
          <div className="profile__avatar" style={{ width: 72, height: 72, fontSize: 28, marginBottom: 16 }}>
            <span>A</span>
          </div>
          <div className="profile__info" style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: 22 }}>{t('auth.sign_in_to_continue')}</h1>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: '0 0 20px' }}>
              {t('profile.sign_in_prompt')}
            </p>
            <button
              onClick={() => setShowAuth(true)}
              style={{
                padding: '12px 32px', borderRadius: 100, border: 'none',
                background: 'var(--accent-gradient)', color: '#fff', fontSize: 14, fontWeight: 600,
                cursor: 'pointer', fontFamily: 'inherit',
              }}
            >
              {t('auth.sign_in')}
            </button>
          </div>
        </div>
        {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
      </div>
    );
  }

  return (
    <div className="page profile" role="region" aria-label={t('accessibility.user_profile')}>
      <div className="profile__card">
        <div className="profile__avatar" aria-hidden="true">
          <span>{userInitial}</span>
        </div>
        <div className="profile__info">
          <h1>{userName}</h1>
          <p>{watchHistory.length} {t('profile.videos_watched')} · {likedVideos.length} {t('profile.liked')}</p>
          {profile?.channel_description && (
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '6px 0 0', lineHeight: 1.5 }}>
              {profile.channel_description}
            </p>
          )}
          <div className="profile__stats">
            <div className="profile__stat">
              <strong>{watchHistory.length}</strong>
              <span>{t('profile.history')}</span>
            </div>
            <div className="profile__stat">
              <strong>{likedVideos.length}</strong>
              <span>{t('profile.liked')}</span>
            </div>
            <div className="profile__stat">
              <strong>{savedVideos.length}</strong>
              <span>{t('profile.saved')}</span>
            </div>
          </div>
        </div>
      </div>

      {savedVideos.length > 0 && (
        <section className="profile__section" aria-label={t('profile.saved_videos')}>
          <h2>{t('profile.saved_videos')}</h2>
          <div className="profile__scroll">
            {savedVideos.map((v) => (
              <div key={v.id} className="profile__card-item">
                <VideoCard video={v} compact />
              </div>
            ))}
          </div>
        </section>
      )}

      {likedVideos.length > 0 && (
        <section className="profile__section" aria-label={t('profile.liked_videos')}>
          <h2>{t('profile.liked_videos')}</h2>
          <div className="profile__scroll">
            {likedVideos.map((v) => (
              <div key={v.id} className="profile__card-item">
                <VideoCard video={v} compact />
              </div>
            ))}
          </div>
        </section>
      )}

      {watchHistory.length > 0 && (
        <section className="profile__section" aria-label={t('profile.recently_watched')}>
          <h2>{t('profile.recently_watched')}</h2>
          <div className="profile__scroll">
            {watchHistory.slice(0, 8).map((v) => (
              <div key={v.id} className="profile__card-item">
                <VideoCard video={v} compact />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default Profile;
