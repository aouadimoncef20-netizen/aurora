import React, { useState } from 'react';
import VideoCard from '../components/VideoCard';
import { useApp } from '../context/AppContext';
import { categories } from '../data/videos';
import './Explore.css';

const Explore = ({ videos, shorts }) => {
  const { playVideo } = useApp();
  const [activeTag, setActiveTag] = useState('All');

  const filtered = activeTag === 'All'
    ? videos
    : videos.filter((v) => v.category === activeTag);

  return (
    <div className="page explore">
      <div className="explore__header">
        <h1>Explore</h1>
        <p>Discover content across every category</p>
      </div>

      <div className="explore__tags">
        {categories.map((cat) => (
          <button
            key={cat}
            className={`explore__tag ${activeTag === cat ? 'explore__tag--active' : ''}`}
            onClick={() => setActiveTag(cat)}
          >
            {cat === 'AI' ? '🤖 AI' : cat === 'Live' ? '🔴 Live' : cat === 'Podcasts' ? '🎙️ Podcasts' : cat}
          </button>
        ))}
      </div>

      <div className="explore__grid">
        {filtered.map((video) => (
          <div key={video.id} onClick={() => playVideo(video)}>
            <VideoCard video={video} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Explore;
