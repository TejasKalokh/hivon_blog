'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { upgradeToAuthor } from '@/actions/auth';

export default function BecomeAuthorPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleUpgrade = async () => {
    if (loading) return;
    setLoading(true);
    setError('');

    const result = await upgradeToAuthor();

    if (result?.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);

    // Full page reload to re-initialize Navbar with new role
    setTimeout(() => {
      window.location.href = '/blog/new';
    }, 1500);
  };

  return (
    <div className="auth-page">
      <div className="auth-card animate-fade-in" style={{ maxWidth: '520px' }}>
        <div className="auth-header">
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✍️</div>
          <h1 className="auth-title">Become an Author</h1>
          <p className="auth-subtitle">
            Upgrade your account to start writing and publishing blog posts
          </p>
        </div>

        {error && (
          <div className="alert alert-error">{error}</div>
        )}

        {success ? (
          <div className="alert alert-success" style={{ textAlign: 'center' }}>
            🎉 You&apos;re now an Author! Redirecting to write your first post...
          </div>
        ) : (
          <>
            <div style={{
              background: 'var(--color-bg-secondary)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-lg)',
              marginBottom: 'var(--space-xl)',
            }}>
              <h3 style={{ fontSize: 'var(--font-size-md)', marginBottom: 'var(--space-md)' }}>
                As an Author, you can:
              </h3>
              <ul style={{
                listStyle: 'none',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-sm)',
                fontSize: 'var(--font-size-sm)',
                color: 'var(--color-text-secondary)',
              }}>
                <li>✅ Create and publish blog posts</li>
                <li>✅ Upload featured images</li>
                <li>✅ Get AI-generated summaries for your posts</li>
                <li>✅ Edit and delete your own posts</li>
                <li>✅ View comments on your posts</li>
                <li>✅ Continue commenting on all posts</li>
              </ul>
            </div>

            <button
              onClick={handleUpgrade}
              className="btn btn-primary btn-lg"
              disabled={loading}
              id="upgrade-to-author"
              style={{ width: '100%' }}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Upgrading...
                </>
              ) : (
                '🚀 Upgrade to Author'
              )}
            </button>

            <p style={{
              textAlign: 'center',
              marginTop: 'var(--space-md)',
              fontSize: 'var(--font-size-xs)',
              color: 'var(--color-text-muted)',
            }}>
              This action is instant and free. You&apos;ll keep all your existing comments and data.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
