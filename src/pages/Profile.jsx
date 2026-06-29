import React from 'react';
import { useApp } from '../context/AppContext';
import VideoCard from '../components/VideoCard';
import './Profile.css';

const Profile = () => {
  const { likedVideos, savedVideos, watchHistory, playVideo } = useApp();

  return (
    <div className="page profile">
      <div className="profile__card">
        <div className="profile__avatar">
          <span>A</span>
        </div>
        <div className="profile__info">
          <h1>Explorer</h1>
          <p>{watchHistory.length} videos watched · {likedVideos.length} liked</p>
          <div className="profile__stats">
            <div className="profile__stat">
              <strong>{watchHistory.length}</strong>
              <span>History</span>
            </div>
            <div className="profile__stat">
              <strong>{likedVideos.length}</strong>
              <span>Liked</span>
            </div>
            <div className="profile__stat">
              <strong>{savedVideos.length}</strong>
              <span>Saved</span>
            </div>
          </div>
        </div>
      </div>

      {savedVideos.length > 0 && (
        <section className="profile__section">
          <h2>Saved Videos</h2>
          <div className="profile__scroll">
            {savedVideos.map((v) => (
              <div key={v.id} className="profile__card-item" onClick={() => playVideo(v)}>
                <VideoCard video={v} compact />
              </div>
            ))}
          </div>
        </section>
      )}

      {likedVideos.length > 0 && (
        <section className="profile__section">
          <h2>Liked Videos</h2>
          <div className="profile__scroll">
            {likedVideos.map((v) => (
              <div key={v.id} className="profile__card-item" onClick={() => playVideo(v)}>
                <VideoCard video={v} compact />
              </div>
            ))}
          </div>
        </section>
      )}

      {watchHistory.length > 0 && (
        <section className="profile__section">
          <h2>Recently Watched</h2>
          <div className="profile__scroll">
            {watchHistory.slice(0, 8).map((v) => (
              <div key={v.id} className="profile__card-item" onClick={() => playVideo(v)}>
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
