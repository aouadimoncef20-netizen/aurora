import React, { useEffect, useRef } from 'react';

const CommentDeleteConfirm = ({ onConfirm, onCancel }) => {
  const cancelRef = useRef(null);

  useEffect(() => {
    cancelRef.current?.focus();
    const handleKey = (e) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onCancel]);

  return (
    <div className="comments__confirm-overlay" onClick={onCancel}>
      <div className="comments__confirm-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="comments__confirm-icon">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="#FF6584">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
          </svg>
        </div>
        <h3 className="comments__confirm-title">Delete comment?</h3>
        <p className="comments__confirm-text">
          Are you sure you want to delete this comment? This action cannot be undone.
        </p>
        <div className="comments__confirm-buttons">
          <button
            ref={cancelRef}
            className="comments__confirm-btn comments__confirm-btn--cancel"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="comments__confirm-btn comments__confirm-btn--delete"
            onClick={onConfirm}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default CommentDeleteConfirm;
