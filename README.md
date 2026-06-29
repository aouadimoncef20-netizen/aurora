# Aurora ✨

A video discovery platform with a magazine-inspired editorial layout. Not a YouTube clone — a completely reimagined viewing experience built around vibes, discovery, and visual polish.

![Aurora](https://img.shields.io/badge/Aurora-v2.0-6C5CE7?style=flat-square)

## Concept

Aurora ditches the traditional YouTube layout (left sidebar, categories bar, dense grid) in favor of:

- **Bottom navigation** — Mobile-first tab bar with Home, Explore, Library, Profile
- **Hero spotlight** — Featured video carousel with gradient overlay and auto-rotate
- **Magazine-style rows** — Horizontal scroll sections with themed curation (Editor's Picks, Trending Now, Hidden Gems, Quick Hits, Fresh Uploads)
- **Glassmorphism + gradients** — Rich dark palette (#08080F) with violet/pink/cyan accents and frosted glass cards

## Features

### 🎨 Visual Identity
- **Aurora gradient** — Violet (#6C5CE7) → Pink (#FD79A8) → Cyan (#00CEC9) as the core brand gradient
- **Glass cards** — `rgba(255,255,255,0.04)` backgrounds with blur and subtle borders
- **Glow effects** — Box-shadows on interactive elements using the accent palette
- **Smooth transitions** — Page enter animation with cubic-bezier easing, hover scale transforms
- **Animated banner** — Channel page has a shifting aurora borealis gradient animation

### 🏠 Redesigned Home
- **Hero section** — Large featured video with gradient, category badge, "Watch Now" CTA, auto-rotating carousel dots
- **Subscriptions bar** — Horizontal scrollable channel chips with avatars
- **Editor's Picks** — Verified channel highlights in a scrollable row
- **Trending Now** — Most-viewed content, sorted
- **Quick Hits** — Short-form vertical video cards
- **Hidden Gems** — Unverified but great content
- **Fresh Uploads** — The newest additions
- **Skeleton loading** — Shimmer placeholders while the hero and cards load

### 🧭 Explore Page
- Category tag cloud with emoji-enhanced labels
- Gradient title with matching accent
- Responsive grid with pill-shaped tag filters

### 📚 Library & Profile
- **Library** — Watch history, liked videos, saved content in horizontal scroll sections
- **Profile** — Stats card (videos watched, liked, saved), content overview
- All state persisted in localStorage

### 🎬 Video Player
- **Immersive screen** — 16:9 player with gradient overlay, custom controls, progress bar
- **Action bar** — Channel avatar + subscribe, like/heart toggle, save toggle, share
- **Tabbed content** — About (description with expand/collapse) and Comments tabs
- **Up Next sidebar** — Related videos with thumbnail previews

### 💬 Comments
- Threaded discussions with reply nesting
- Channel verification badges on creator replies
- Like counters, sort button, polished input form with expandable actions

### ⌨️ UX
- `Esc` to go back from video player
- Toast notifications for all actions (like, save, subscribe)
- Error Boundary with gradient retry button
- Respects `prefers-reduced-motion`

## Quick Start

```bash
npm install
npm start
```

Opens at [http://localhost:3000](http://localhost:3000)

## Build

```bash
npm run build
```

## Project Structure

```
src/
├── components/
│   ├── Header.jsx          — Minimal header with search + autocomplete dropdown
│   ├── BottomNav.jsx       — Mobile-first tab navigation (Home/Explore/Library/Profile)
│   ├── VideoCard.jsx       — Card with glassmorphism, hover zoom, category tag
│   ├── ShortCard.jsx       — Vertical short-form card with play overlay
│   ├── Comments.jsx        — Threaded comments with reply nesting
│   ├── SkeletonCard.jsx    — Loading shimmer placeholder
│   ├── Toast.jsx           — Frosted glass notification toasts
│   └── ErrorBoundary.jsx   — Error catch with retry
├── pages/
│   ├── Home.jsx            — Magazine layout: hero + scrollable rows
│   ├── Explore.jsx         — Category filter grid
│   ├── Library.jsx         — History, likes, saves
│   ├── Profile.jsx         — User stats + content
│   ├── VideoPlayer.jsx     — Immersive player + tabs + related
│   └── ChannelPage.jsx     — Aurora banner + video grid
├── context/
│   └── AppContext.jsx      — Global state (history, likes, saves, subs)
├── hooks/
│   ├── useLocalStorage.js  — Persistent state
│   └── useDebounce.js      — Debounced values
└── data/
    ├── videos.js           — 24 videos, shorts, subscriptions, live streams, trending
    └── comments.js         — Threaded comment data with replies
```

## Tech

- **React 19** — Hooks, context, portals
- **CSS Custom Properties** — Design token system via `:root` variables
- **Glassmorphism** — `backdrop-filter: blur()` throughout
- **localStorage** — Client-side persistence
- **IntersectionObserver** — Scroll-based interactions
