import React, { useState } from 'react';
import { commentsData, defaultComments } from '../data/comments';
import './Comments.css';

const ReplyItem = ({ reply }) => (
  <div className="comments__reply">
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
        <span className="comments__author">{reply.author}</span>
        <span className="comments__time">{reply.time}</span>
      </div>
      <p className="comments__text">{reply.text}</p>
      <div className="comments__actions">
        <button className="comments__action">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/></svg>
          {reply.likes}
        </button>
        <button className="comments__action">Reply</button>
      </div>
    </div>
  </div>
);

const CommentItem = ({ comment }) => (
  <div className="comments__item">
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
        <span className="comments__author">{comment.author}</span>
        <span className="comments__time">{comment.time}</span>
      </div>
      <p className="comments__text">{comment.text}</p>
      <div className="comments__actions">
        <button className="comments__action">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/></svg>
          {comment.likes}
        </button>
        <button className="comments__action">Reply</button>
      </div>
      {comment.replies?.length > 0 && (
        <button className="comments__replies-toggle">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z"/></svg>
          {comment.replies.length} {comment.replies.length === 1 ? 'reply' : 'replies'}
        </button>
      )}
      {comment.replies?.map((reply) => (
        <ReplyItem key={reply.id} reply={reply} />
      ))}
    </div>
  </div>
);

const Comments = ({ videoId }) => {
  const [text, setText] = useState('');
  const comments = commentsData[videoId] || defaultComments;
  const total = comments.reduce((s, c) => s + 1 + (c.replies?.length || 0), 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setText('');
  };

  return (
    <div className="comments">
      <div className="comments__head">
        <span className="comments__count">{total} Comments</span>
        <button className="comments__sort">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M3 18h6v-2H3v2zM3 6v2h18V6H3zm0 7h12v-2H3v2z"/></svg>
          Sort
        </button>
      </div>

      <form className="comments__form" onSubmit={handleSubmit}>
        <div className="comments__av"><span>A</span></div>
        <div className="comments__form-wrap">
          <input
            type="text"
            className="comments__input"
            placeholder="Add a comment..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="comments__line" />
          {text && (
            <div className="comments__form-btns">
              <button type="button" className="comments__cancel" onClick={() => setText('')}>Cancel</button>
              <button type="submit" className="comments__submit">Comment</button>
            </div>
          )}
        </div>
      </form>

      <div className="comments__list">
        {comments.map((comment) => (
          <CommentItem key={comment.id} comment={comment} />
        ))}
      </div>
    </div>
  );
};

export default Comments;
