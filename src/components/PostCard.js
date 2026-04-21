import Link from 'next/link';
import { formatDate, truncateText, getInitials } from '@/lib/utils';

/**
 * PostCard component for the blog listing page.
 * Displays featured image, title, AI summary preview, author, and date.
 */
export default function PostCard({ post }) {
  const authorName = post.author?.name || 'Unknown Author';
  const summary = truncateText(post.summary, 150);

  return (
    <Link href={`/blog/${post.id}`} className="card animate-fade-in" id={`post-card-${post.id}`}>
      {post.image_url ? (
        <img
          src={post.image_url}
          alt={post.title}
          className="card-image"
          loading="lazy"
        />
      ) : (
        <div className="card-image-placeholder">
          <span style={{ fontSize: '3rem', opacity: 0.5 }}>📝</span>
        </div>
      )}

      <div className="card-body">
        <h3 className="card-title">{post.title}</h3>

        {summary && (
          <p className="card-summary">{summary}</p>
        )}

        <div className="card-meta">
          <div className="card-author">
            <div className="card-author-avatar">
              {getInitials(authorName)}
            </div>
            <span>{authorName}</span>
          </div>
          <span className="card-date">{formatDate(post.created_at)}</span>
        </div>
      </div>
    </Link>
  );
}
