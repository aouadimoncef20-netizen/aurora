import React, { useState, useEffect, useMemo } from 'react';
import VideoCard from '../components/VideoCard';
import { useApp } from '../context/AppContext';
import { categories } from '../data/videos';
import './Home.css';

const Home = ({ videos }) => {
  const { playVideo, searchQuery } = useApp();
  const [activeCategory, setActiveCategory] = useState('All');
  const [loaded, setLoaded] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => { const t = setTimeout(() => setLoaded(true), 500); return () => clearTimeout(t); }, []);

  // Hero auto-rotate
  useEffect(() => {
    if (!videos.length) return;
    const interval = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % Math.min(5, videos.length));
    }, 7000);
    return () => clearInterval(interval);
  }, [videos.length]);

  const filtered = useMemo(() => {
    if (searchQuery) {
      return videos.filter(
        (v) =>
          v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          v.channel.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (activeCategory === 'All') return videos;
    return videos.filter((v) => v.category === activeCategory);
  }, [videos, searchQuery, activeCategory]);

  const hero = videos[heroIndex] || videos[0];

  // Search mode
  if (searchQuery) {
    return (
      <div className="page">
        <div className="home__search-header">
          <h2>Search results</h2>
          <p>{filtered.length} result{filtered.length !== 1 ? 's' : ''} for "<strong>{searchQuery}</strong>"</p>
        </div>
        {filtered.length === 0 ? (
          <div className="home__empty">
            <svg viewBox="0 0 24 24" width="48" height="48" fill="var(--text-tertiary)">
              <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
            </svg>
            <h3>No results</h3>
            <p>Try different keywords</p>
          </div>
        ) : (
          <div className="home__grid">
            {filtered.map((v) => (
              <div key={v.id} onClick={() => playVideo(v)}>
                <VideoCard video={v} />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="page home">
      {/* Categories */}
      <div className="home__cats">
        {categories.map((cat) => (
          <button
            key={cat}
            className={`home__cat ${activeCategory === cat ? 'home__cat--active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Hero */}
      {loaded && hero && (
        <section className="hero" onClick={() => playVideo(hero)}>
          <div className="hero__media">
            <img src={hero.thumbnail} alt={hero.title} />
            <div className="hero__gradient" />
            <div className="hero__badge">Featured</div>
          </div>
          <div className="hero__info">
            <div className="hero__meta">
              <span className="hero__cat">{hero.category}</span>
              <span>·</span>
              <span>{hero.views} views</span>
            </div>
            <h1 className="hero__title">{hero.title}</h1>
            <p className="hero__channel">{hero.channel}</p>
            <button className="hero__play" onClick={(e) => { e.stopPropagation(); playVideo(hero); }}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              Watch Now
            </button>
          </div>
          <div className="hero__dots">
            {Array.from({ length: Math.min(5, videos.length) }).map((_, i) => (
              <button
                key={i}
                className={`hero__dot ${i === heroIndex ? 'hero__dot--active' : ''}`}
                onClick={(e) => { e.stopPropagation(); setHeroIndex(i); }}
              />
            ))}
          </div>
        </section>
      )}

      {!loaded && (
        <div className="hero__skeleton">
          <div className="hero__sk-media sk-pulse" />
          <div className="hero__sk-info">
            <div className="sk-pulse" style={{ width: 100, height: 14, borderRadius: 4, background: 'var(--bg-secondary)' }} />
            <div className="sk-pulse" style={{ width: '80%', height: 24, borderRadius: 6, background: 'var(--bg-secondary)' }} />
            <div className="sk-pulse" style={{ width: '50%', height: 24, borderRadius: 6, background: 'var(--bg-secondary)' }} />
          </div>
        </div>
      )}

      {/* Video Grid */}
      <div className="home__grid">
        {filtered.map((video) => (
          <div key={video.id} onClick={() => playVideo(video)}>
            <VideoCard video={video} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;
