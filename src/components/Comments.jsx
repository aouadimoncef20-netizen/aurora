import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { commentsData, defaultComments } from '../data/comments';
import { useSupabase } from '../context/SupabaseContext';
import CommentDeleteConfirm from './CommentDeleteConfirm';
import './Comments.css';

/* ─── Helpers ─────────────────────────────────────────── */
const formatCount = (n) => {
  if (!n || n === 0) return '0';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace('.0', '')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace('.0', '')}K`;
  return n.toLocaleString();
};

const generateId = () => `c_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

const getRelativeTime = () => {
  return 'Just now';
};

/* ─── Sort options ────────────────────────────────────── */
const SORT_TOP = 'top';
const SORT_NEW = 'newest';

/* ─── ReplyItem ───────────────────────────────────────── */
const ReplyItem = ({ reply, currentUserId, onEdit, onDelete, onLike, editingId, editingText, setEditingText, handleSaveEdit, handleCancelEdit }) => {
  const isOwn = currentUserId && reply.author_id === currentUserId;
  const isEditing = editingId === reply.id;
  const [liked, setLiked] = useState(false);

  const handleLikeClick = () => {
    if (onLike) onLike(reply.id);
    setLiked((prev) => !prev);
  };

  return (
    <div className={`comments__reply ${reply.isNew ? 'comments__reply--new' : ''}`}>
      <div className={`comments__av ${reply.isChannel ? 'comments__av--channel' : ''}`}>
        <span>{reply.avatar || reply.author[0]}</span>
        {reply.isChannel && (
          <svg viewBox="0 0 24 24" width="10" height="10" className="comments__badge">
            <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="var(--accent-1)"/>
          </svg>
        )}
      </div>
      <div className="comments__body">
        <div className="comments__meta">
          <span className="comments__author">
            {reply.author}
            {isOwn && <span className="comments__you-badge">You</span>}
          </span>
          <span className="comments__time">
            {reply.edited_at ? `${reply.time || 'just now'} (edited)` : (reply.time || 'just now')}
          </span>
        </div>

        {isEditing ? (
          <div className="comments__edit-wrap">
            <textarea
              className="comments__edit-textarea"
              value={editingText}
              onChange={(e) => setEditingText(e.target.value)}
              autoFocus
              rows={2}
            />
            <div className="comments__edit-btns">
              <button className="comments__cancel comments__edit-btn" onClick={handleCancelEdit}>Cancel</button>
              <button className="comments__submit comments__edit-btn" onClick={() => handleSaveEdit(reply.id)} disabled={!editingText.trim()}>Save</button>
            </div>
          </div>
        ) : (
          <p className="comments__text">{reply.text}</p>
        )}

        <div className="comments__actions">
          <button className={`comments__action comments__like ${liked ? 'comments__like--active' : ''}`} onClick={handleLikeClick}>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
              {liked
                ? <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                : <path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z"/>
              }
            </svg>
            {reply.likes > 0 && formatCount(reply.likes)}
          </button>
          <button className="comments__action">Reply</button>
          {isOwn && (
            <>
              <button className="comments__action comments__action--icon" onClick={() => onEdit(reply)} title="Edit">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                  <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                </svg>
              </button>
              <button className="comments__action comments__action--icon comments__action--delete" onClick={() => onDelete(reply)} title="Delete">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                  <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                </svg>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* ─── CommentItem ─────────────────────────────────────── */
const CommentItem = ({ comment, currentUserId, onEdit, onDelete, onLike, editingId, editingText, setEditingText, handleSaveEdit, handleCancelEdit }) => {
  const [repliesOpen, setRepliesOpen] = useState(false);
  const isOwn = currentUserId && comment.author_id === currentUserId;
  const isEditing = editingId === comment.id;
  const [liked, setLiked] = useState(false);

  const handleLikeClick = () => {
    if (onLike) onLike(comment.id);
    setLiked((prev) => !prev);
  };

  const replyCount = comment.replies?.length || 0;

  return (
    <div className={`comments__item ${comment.isNew ? 'comments__item--new' : ''}`}>
      <div className={`comments__av ${comment.isChannel ? 'comments__av--channel' : ''}`}>
        <span>{comment.avatar || comment.author[0]}</span>
        {comment.isChannel && (
          <svg viewBox="0 0 24 24" width="10" height="10" className="comments__badge">
            <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="var(--accent-1)"/>
          </svg>
        )}
      </div>
      <div className="comments__body">
        <div className="comments__meta">
          <span className="comments__author" onDoubleClick={() => isOwn && onEdit(comment)} style={isOwn ? { cursor: 'pointer' } : {}}>
            {comment.author}
            {isOwn && <span className="comments__you-badge">You</span>}
          </span>
          <span className="comments__time">
            {comment.edited_at ? `${comment.time || 'just now'} (edited)` : (comment.time || 'just now')}
          </span>
        </div>

        {isEditing ? (
          <div className="comments__edit-wrap">
            <textarea
              className="comments__edit-textarea"
              value={editingText}
              onChange={(e) => setEditingText(e.target.value)}
              autoFocus
              rows={3}
            />
            <div className="comments__edit-btns">
              <button className="comments__cancel comments__edit-btn" onClick={handleCancelEdit}>Cancel</button>
              <button className="comments__submit comments__edit-btn" onClick={() => handleSaveEdit(comment.id)} disabled={!editingText.trim()}>Save</button>
            </div>
          </div>
        ) : (
          <p className="comments__text">{comment.text}</p>
        )}

        <div className="comments__actions">
          <button className={`comments__action comments__like ${liked ? 'comments__like--active' : ''}`} onClick={handleLikeClick}>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
              {liked
                ? <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                : <path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z"/>
              }
            </svg>
            {comment.likes > 0 && formatCount(comment.likes)}
          </button>
          <button className="comments__action">Reply</button>
          {isOwn && (
            <>
              <button className="comments__action comments__action--icon" onClick={() => onEdit(comment)} title="Edit">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                  <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                </svg>
              </button>
              <button className="comments__action comments__action--icon comments__action--delete" onClick={() => onDelete(comment)} title="Delete">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                  <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                </svg>
              </button>
            </>
          )}
        </div>

        {replyCount > 0 && (
          <button className="comments__replies-toggle" onClick={() => setRepliesOpen(!repliesOpen)}>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" style={{ transform: repliesOpen ? 'rotate(180deg)' : '', transition: 'transform 0.2s' }}>
              <path d="M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z"/>
            </svg>
            {replyCount} {replyCount === 1 ? 'reply' : 'replies'}
          </button>
        )}
        {repliesOpen && comment.replies?.map((reply) => (
          <ReplyItem
            key={reply.id}
            reply={reply}
            currentUserId={currentUserId}
            onEdit={onEdit}
            onDelete={onDelete}
            onLike={onLike}
            editingId={editingId}
            editingText={editingText}
            setEditingText={setEditingText}
            handleSaveEdit={handleSaveEdit}
            handleCancelEdit={handleCancelEdit}
          />
        ))}
      </div>
    </div>
  );
};

/* ─── Main Comments Component ─────────────────────────── */
const Comments = ({ videoId }) => {
  const supabaseCtx = useSupabase();
  const { user, profile, demoMode, addComment, updateComment, deleteComment, likeComment, getComments: supabaseGetComments, isConfigured } = supabaseCtx;

  /* ── State ────────────────────────────────────────── */
  const [text, setText] = useState('');
  const [comments, setComments] = useState([]);
  const [sortBy, setSortBy] = useState(SORT_TOP);
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const listRef = useRef(null);
  const formRef = useRef(null);
  const sortRef = useRef(null);

  /* ── Demo mode identity ────────────────────────────── */
  const [demoUserId] = useState(() => `demo_${Math.random().toString(36).slice(2, 8)}`);
  const currentUserId = useMemo(() => {
    if (!demoMode && user) return user.id;
    return demoUserId;
  }, [demoMode, user, demoUserId]);

  /* ── Load comments ────────────────────────────────── */
  const loadComments = useCallback(async () => {
    setLoading(true);
    try {
      if (!demoMode && isConfigured) {
        const { data, isMock } = await supabaseGetComments(videoId);
        if (!isMock && data) {
          // Fetch replies for each comment
          const withReplies = await Promise.all(
            data.map(async (c) => {
              const { data: replies } = await supabaseCtx.getReplies(c.id);
              return { ...c, replies: replies || [] };
            })
          );
          setComments(withReplies);
        } else {
          // Fallback to mock
          setComments(commentsData[videoId] || defaultComments);
        }
      } else {
        setComments(commentsData[videoId] || defaultComments);
      }
    } catch {
      setComments(commentsData[videoId] || defaultComments);
    } finally {
      setLoading(false);
    }
  }, [videoId, demoMode, isConfigured, supabaseGetComments, supabaseCtx]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  /* ── Real-time subscription (Supabase) ────────────── */
  useEffect(() => {
    if (demoMode || !isConfigured) return;

    let channel;
    try {
      const { supabase } = require('../supabase/client');
      channel = supabase
        .channel(`comments:${videoId}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'comments',
            filter: `video_id=eq.${videoId}`,
          },
          (payload) => {
            const newComment = payload.new;
            // Only add top-level comments (parent_id is null)
            if (!newComment.parent_id) {
              setComments((prev) => [{ ...newComment, replies: [], isNew: true }, ...prev]);
              // Remove isNew flag after animation
              setTimeout(() => {
                setComments((prev) =>
                  prev.map((c) => (c.id === newComment.id ? { ...c, isNew: false } : c))
                );
              }, 600);
            }
          }
        )
        .subscribe();
    } catch (e) {
      // Realtime subscription failed silently
    }

    return () => {
      if (channel) {
        try {
          const { supabase } = require('../supabase/client');
          supabase.removeChannel(channel);
        } catch {}
      }
    };
  }, [videoId, demoMode, isConfigured]);

  /* ── Sorted comments ──────────────────────────────── */
  const sortedComments = useMemo(() => {
    const list = [...comments];
    if (sortBy === SORT_TOP) {
      list.sort((a, b) => (b.likes || 0) - (a.likes || 0));
    } else {
      // For demo mode, comments don't have real timestamps,
      // so we rely on the order they were returned.
      // For Supabase mode, they come newest-first from the query.
      // We'll reverse to get newest-first display for demo mode.
      if (demoMode) list.reverse();
    }
    return list;
  }, [comments, sortBy, demoMode]);

  /* ── Total count with formatting ──────────────────── */
  const totalCount = useMemo(() => {
    return comments.reduce((s, c) => s + 1 + (c.replies?.length || 0), 0);
  }, [comments]);

  /* ── Submit comment ───────────────────────────────── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() || submitting) return;
    setSubmitting(true);

    try {
      if (!demoMode && isConfigured && user) {
        const { data, error } = await addComment(videoId, text);
        if (error) throw error;
        if (data) {
          const newComment = { ...data, replies: [], isNew: true };
          setComments((prev) => [newComment, ...prev]);
          // Remove isNew after animation
          setTimeout(() => {
            setComments((prev) =>
              prev.map((c) => (c.id === data.id ? { ...c, isNew: false } : c))
            );
          }, 600);
        }
      } else {
        // Demo mode: create a local comment
        const newComment = {
          id: generateId(),
          author: profile?.display_name || user?.email?.split('@')[0] || 'You',
          author_id: currentUserId,
          avatar: 'Y',
          text: text.trim(),
          time: getRelativeTime(),
          likes: 0,
          replies: [],
          isNew: true,
        };
        setComments((prev) => [newComment, ...prev]);
        setTimeout(() => {
          setComments((prev) =>
            prev.map((c) => (c.id === newComment.id ? { ...c, isNew: false } : c))
          );
        }, 600);
      }

      setText('');
      // Auto-scroll to top of list
      setTimeout(() => {
        listRef.current?.firstChild?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    } catch (err) {
      // Submit failed
    } finally {
      setSubmitting(false);
    }
  };

  /* ── Edit ──────────────────────────────────────────── */
  const handleEdit = (item) => {
    setEditingId(item.id);
    setEditingText(item.text);
  };

  const handleSaveEdit = async (id) => {
    if (!editingText.trim()) return;

    try {
      if (!demoMode && isConfigured) {
        const { data, error } = await updateComment(id, editingText.trim());
        if (error) throw error;
        if (data) {
          setComments((prev) =>
            prev.map((c) =>
              c.id === id
                ? { ...c, text: editingText.trim(), edited_at: new Date().toISOString() }
                : {
                    ...c,
                    replies: c.replies?.map((r) =>
                      r.id === id
                        ? { ...r, text: editingText.trim(), edited_at: new Date().toISOString() }
                        : r
                    ),
                  }
            )
          );
        }
      } else {
        // Demo mode: just update locally
        setComments((prev) =>
          prev.map((c) =>
            c.id === id
              ? { ...c, text: editingText.trim(), edited_at: new Date().toISOString() }
              : {
                  ...c,
                  replies: c.replies?.map((r) =>
                    r.id === id
                      ? { ...r, text: editingText.trim(), edited_at: new Date().toISOString() }
                      : r
                  ),
                }
          )
        );
      }
      setEditingId(null);
      setEditingText('');
    } catch {
      // Edit failed
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingText('');
  };

  /* ── Delete ────────────────────────────────────────── */
  const handleDeleteRequest = (item) => {
    setDeleteTarget(item);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;

    try {
      if (!demoMode && isConfigured) {
        const { error } = await deleteComment(id);
        if (error) throw error;
      }
      setComments((prev) =>
        prev
          .filter((c) => c.id !== id)
          .map((c) => ({
            ...c,
            replies: c.replies?.filter((r) => r.id !== id),
          }))
      );
    } catch {
      // Delete failed
    } finally {
      setDeleteTarget(null);
    }
  };

  /* ── Like ──────────────────────────────────────────── */
  const handleLike = async (id) => {
    if (!demoMode && isConfigured && user) {
      await likeComment(id);
    }
    // Optimistic update happens in the item's local state
  };

  /* ── Sort toggle ───────────────────────────────────── */
  const toggleSort = (mode) => {
    setSortBy(mode);
    setShowSortMenu(false);
  };

  /* ── Close sort menu on outside click ──────────────── */
  useEffect(() => {
    const handleClick = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setShowSortMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  /* ── Render ────────────────────────────────────────── */
  return (
    <div className="comments">
      {/* ── Header ──────────────────────────────────── */}
      <div className="comments__head">
        <span className="comments__count">{formatCount(totalCount)} Comments</span>
        <div className="comments__sort-wrap" ref={sortRef}>
          <button className="comments__sort" onClick={() => setShowSortMenu(!showSortMenu)}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <path d="M3 18h6v-2H3v2zM3 6v2h18V6H3zm0 7h12v-2H3v2z"/>
            </svg>
            Sort by: {sortBy === SORT_TOP ? 'Top' : 'Newest'}
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" style={{ marginLeft: 2 }}>
              <path d="M7 10l5 5 5-5z"/>
            </svg>
          </button>
          {showSortMenu && (
            <div className="comments__sort-menu">
              <button
                className={`comments__sort-opt ${sortBy === SORT_TOP ? 'comments__sort-opt--active' : ''}`}
                onClick={() => toggleSort(SORT_TOP)}
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
                </svg>
                Top (most likes)
              </button>
              <button
                className={`comments__sort-opt ${sortBy === SORT_NEW ? 'comments__sort-opt--active' : ''}`}
                onClick={() => toggleSort(SORT_NEW)}
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
                </svg>
                Newest first
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Form ────────────────────────────────────── */}
      <form className="comments__form" onSubmit={handleSubmit} ref={formRef}>
        <div className="comments__av">
          <span>{profile?.avatar_url || (user ? (user.email?.[0] || 'U') : 'A')}</span>
        </div>
        <div className="comments__form-wrap">
          <input
            type="text"
            className="comments__input"
            placeholder="Add a comment..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={submitting}
          />
          <div className="comments__line" />
          {text && (
            <div className="comments__form-btns">
              <button type="button" className="comments__cancel" onClick={() => setText('')} disabled={submitting}>
                Cancel
              </button>
              <button type="submit" className="comments__submit" disabled={submitting || !text.trim()}>
                {submitting ? 'Posting...' : 'Comment'}
              </button>
            </div>
          )}
        </div>
      </form>

      {/* ── List ────────────────────────────────────── */}
      <div className="comments__list" ref={listRef}>
        {loading ? (
          <div className="comments__loading">
            {[1, 2, 3].map((i) => (
              <div key={i} className="comments__skeleton">
                <div className="comments__skeleton-av" />
                <div className="comments__skeleton-lines">
                  <div className="comments__skeleton-line comments__skeleton-line--short" />
                  <div className="comments__skeleton-line" />
                  <div className="comments__skeleton-line comments__skeleton-line--long" />
                </div>
              </div>
            ))}
          </div>
        ) : sortedComments.length === 0 ? (
          <div className="comments__empty">
            <svg viewBox="0 0 24 24" width="48" height="48" fill="var(--text-tertiary)">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z"/>
            </svg>
            <p>No comments yet. Be the first to share your thoughts!</p>
          </div>
        ) : (
          sortedComments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              currentUserId={currentUserId}
              onEdit={handleEdit}
              onDelete={handleDeleteRequest}
              onLike={handleLike}
              editingId={editingId}
              editingText={editingText}
              setEditingText={setEditingText}
              handleSaveEdit={handleSaveEdit}
              handleCancelEdit={handleCancelEdit}
            />
          ))
        )}
      </div>

      {/* ── Delete confirmation ─────────────────────── */}
      {deleteTarget && (
        <CommentDeleteConfirm
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

export default Comments;
