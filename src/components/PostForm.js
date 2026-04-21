'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createPost, updatePost } from '@/actions/posts';
import { validateImageFile } from '@/lib/utils';

/**
 * Shared form for creating and editing blog posts.
 * Handles image upload preview, validation, loading states,
 * and prevents duplicate submissions.
 *
 * @param {{ mode: 'create'|'edit', post?: object }} props
 */
export default function PostForm({ mode = 'create', post = null }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(post?.image_url || null);
  const fileInputRef = useRef(null);
  const formRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setError(validation.error);
      e.target.value = '';
      return;
    }

    setError('');
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prevent duplicate submissions
    if (loading) return;
    setLoading(true);
    setError('');

    try {
      const formData = new FormData(formRef.current);

      if (mode === 'edit' && post) {
        formData.append('postId', post.id);
      }

      const action = mode === 'create' ? createPost : updatePost;
      const result = await action(formData);

      if (result?.error) {
        setError(result.error);
        setLoading(false);
      }
      // On success, the server action redirects automatically
    } catch (err) {
      // redirect() throws NEXT_REDIRECT which is expected
      if (err?.digest?.includes('NEXT_REDIRECT')) {
        return; // This is expected — redirect is happening
      }
      setError('An unexpected error occurred. Please try again.');
      setLoading(false);
    }
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="auth-form" id="post-form">
      {error && (
        <div className="alert alert-error" id="form-error">
          {error}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="title" className="form-label">
          Post Title *
        </label>
        <input
          type="text"
          id="title"
          name="title"
          className="form-input"
          placeholder="Enter an engaging title..."
          defaultValue={post?.title || ''}
          required
          minLength={3}
          disabled={loading}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Featured Image</label>
        <div className="form-file-input">
          <input
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleImageChange}
            ref={fileInputRef}
            disabled={loading}
            id="image-upload"
          />
          <div className="form-file-label">
            <span className="form-file-icon">🖼️</span>
            <span>Click or drag to upload an image</span>
            <span className="form-helper">JPEG, PNG, WebP, GIF — Max 5MB</span>
          </div>
        </div>

        {imagePreview && (
          <div className="image-preview">
            <img src={imagePreview} alt="Preview" />
            <button
              type="button"
              className="image-preview-remove"
              onClick={removeImage}
              aria-label="Remove image"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="body" className="form-label">
          Post Content *
        </label>
        <textarea
          id="body"
          name="body"
          className="form-textarea"
          placeholder="Write your blog post content here..."
          defaultValue={post?.body || ''}
          required
          minLength={10}
          disabled={loading}
          rows={12}
        />
        <span className="form-helper">
          {mode === 'create'
            ? 'An AI-powered summary will be automatically generated when you publish.'
            : 'Note: The AI summary is not regenerated on edit to optimize costs.'}
        </span>
      </div>

      <button
        type="submit"
        className="btn btn-primary btn-lg"
        disabled={loading}
        id="submit-post"
      >
        {loading ? (
          <>
            <span className="spinner"></span>
            {mode === 'create' ? 'Publishing & Generating Summary...' : 'Saving Changes...'}
          </>
        ) : (
          mode === 'create' ? '🚀 Publish Post' : '💾 Save Changes'
        )}
      </button>
    </form>
  );
}
