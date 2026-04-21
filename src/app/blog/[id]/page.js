import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPost } from '@/actions/posts';
import { getComments } from '@/actions/comments';
import { getCurrentUser } from '@/actions/auth';
import CommentSection from '@/components/CommentSection';
import { formatDate, getInitials, getRoleBadgeClass } from '@/lib/utils';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const { post } = await getPost(id);
  if (!post) return { title: 'Post Not Found' };
  return {
    title: `${post.title} — HivonBlog`,
    description: post.summary || post.body?.substring(0, 160),
  };
}

export default async function PostPage({ params }) {
  const { id } = await params;
  const { post, error } = await getPost(id);

  if (!post || error) {
    notFound();
  }

  const { comments } = await getComments(id);
  const { user: currentUser, profile: currentProfile } = await getCurrentUser();

  const canEdit =
    currentProfile?.role === 'admin' ||
    (currentProfile?.role === 'author' && post.author_id === currentUser?.id);

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: '900px' }}>
        {/* Post Header */}
        <div className="post-header animate-fade-in">
          <h1 className="post-title" id="post-title">{post.title}</h1>
          <div className="post-meta">
            <div className="card-author">
              <div className="card-author-avatar">
                {getInitials(post.author?.name)}
              </div>
              <span>{post.author?.name}</span>
              {post.author?.role && (
                <span className={`badge ${getRoleBadgeClass(post.author.role)}`}>
                  {post.author.role}
                </span>
              )}
            </div>
            <span>•</span>
            <span>{formatDate(post.created_at)}</span>
          </div>
        </div>

        {/* Featured Image */}
        {post.image_url && (
          <img
            src={post.image_url}
            alt={post.title}
            className="post-image animate-fade-in"
            id="post-image"
          />
        )}

        {/* AI Summary */}
        {post.summary && (
          <div className="post-summary-box animate-fade-in" id="ai-summary">
            <div className="post-summary-label">🤖 AI-Generated Summary</div>
            <p className="post-summary-text">{post.summary}</p>
          </div>
        )}

        {/* Post Body */}
        <div className="post-body animate-slide-up" id="post-body">
          {post.body.split('\n').map((paragraph, i) =>
            paragraph.trim() ? <p key={i}>{paragraph}</p> : null
          )}
        </div>

        {/* Edit / Delete Actions */}
        {canEdit && (
          <div className="post-actions" id="post-actions">
            <Link
              href={`/blog/edit/${post.id}`}
              className="btn btn-secondary"
              id="edit-post-btn"
            >
              ✏️ Edit Post
            </Link>
          </div>
        )}

        {/* Comments Section */}
        <CommentSection
          comments={comments}
          postId={post.id}
          currentUser={currentUser}
          currentProfile={currentProfile}
        />

        {/* Back Link */}
        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <Link href="/blog" className="btn btn-ghost">
            ← Back to Blog
          </Link>
        </div>
      </div>
    </div>
  );
}
