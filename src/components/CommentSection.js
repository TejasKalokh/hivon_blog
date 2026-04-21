'use client';

import { useState, useRef } from 'react';
import { addComment, deleteComment } from '@/actions/comments';
import { formatDateTime, getInitials, getRoleBadgeClass } from '@/lib/utils';

/**
 * Comments section with list and add form.
 * Only authenticated users can add comments.
 * Users can delete their own comments; admins can delete any.
 *
 * @param {{ comments: Array, postId: string, currentUser: object|null, currentProfile: object|null }} props
 */
export default function CommentSection({
  comments: initialComments,
  postId,
  currentUser,
  currentProfile,
}) {
  const [comments, setComments] = useState(initialComments);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const formRef = useRef(null);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError('');

    const formData = new FormData(formRef.current);
    formData.append('postId', postId);

    const result = await addComment(formData);

    if (result?.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    // Optimistic update — add comment to list immediately
    const newComment = {
      id: Date.now().toString(), // Temporary ID
      comment_text: formData.get('commentText'),
      created_at: new Date().toISOString(),
      user: {
        id: currentUser.id,
        name: currentProfile?.name || 'You',
        avatar_url: currentProfile?.avatar_url,
        role: currentProfile?.role,
      },
    };

    setComments((prev) => [...prev, newComment]);
    formRef.current.reset();
    setLoading(false);
  };

  const handleDeleteComment = async (commentId) => {
    if (deletingId) return;
    setDeletingId(commentId);

    const result = await deleteComment(commentId, postId);

    if (result?.error) {
      setError(result.error);
      setDeletingId(null);
      return;
    }

    setComments((prev) => prev.filter((c) => c.id !== commentId));
    setDeletingId(null);
  };

  const canDelete = (comment) => {
    if (!currentUser) return false;
    if (currentProfile?.role === 'admin') return true;
    return comment.user?.id === currentUser.id;
  };

  return (
    <div className="comments-section" id="comments-section">
      <h2 className="comments-header">
        💬 Comments ({comments.length})
      </h2>

      {/* Add Comment Form — only for authenticated users */}
      {currentUser ? (
        <form
          ref={formRef}
          onSubmit={handleAddComment}
          className="comment-form"
          id="comment-form"
        >
          {error && (
            <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
              {error}
            </div>
          )}
          <div className="comment-form-row">
            <input
              type="text"
              name="commentText"
              className="comment-input"
              placeholder="Write a comment..."
              required
              maxLength={2000}
              disabled={loading}
              id="comment-input"
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              id="submit-comment"
            >
              {loading ? <span className="spinner"></span> : 'Post'}
            </button>
          </div>
        </form>
      ) : (
        <div className="alert alert-info" style={{ marginBottom: '1.5rem' }}>
          Please <a href="/auth/login" style={{ color: 'var(--color-accent)', fontWeight: 600 }}>log in</a> to leave a comment.
        </div>
      )}

      {/* Comments List */}
      {comments.length === 0 ? (
        <div className="empty-state" style={{ padding: '2rem' }}>
          <p className="empty-state-text">No comments yet. Be the first to share your thoughts!</p>
        </div>
      ) : (
        <div className="comment-list">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="comment-item animate-fade-in"
              id={`comment-${comment.id}`}
            >
              <div className="comment-header">
                <div className="comment-user">
                  <div className="comment-avatar">
                    {getInitials(comment.user?.name)}
                  </div>
                  <span className="comment-name">{comment.user?.name || 'User'}</span>
                  {comment.user?.role && (
                    <span className={`badge ${getRoleBadgeClass(comment.user.role)}`}>
                      {comment.user.role}
                    </span>
                  )}
                  <span className="comment-date">
                    {formatDateTime(comment.created_at)}
                  </span>
                </div>

                {canDelete(comment) && (
                  <button
                    onClick={() => handleDeleteComment(comment.id)}
                    className="btn btn-danger btn-sm"
                    disabled={deletingId === comment.id}
                    aria-label="Delete comment"
                  >
                    {deletingId === comment.id ? (
                      <span className="spinner"></span>
                    ) : (
                      '🗑️'
                    )}
                  </button>
                )}
              </div>
              <p className="comment-text">{comment.comment_text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
