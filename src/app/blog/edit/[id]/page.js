import { redirect, notFound } from 'next/navigation';
import { getCurrentUser } from '@/actions/auth';
import { getPost } from '@/actions/posts';
import PostForm from '@/components/PostForm';

export const metadata = {
  title: 'Edit Post — HivonBlog',
};

export default async function EditPostPage({ params }) {
  const { id } = await params;
  const { user, profile } = await getCurrentUser();

  // Must be logged in with author/admin role
  if (!user || !profile || !['author', 'admin'].includes(profile.role)) {
    redirect('/blog');
  }

  const { post, error } = await getPost(id);

  if (!post || error) {
    notFound();
  }

  // Authors can only edit their own posts
  if (profile.role === 'author' && post.author_id !== user.id) {
    redirect('/blog');
  }

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: '720px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }} className="animate-fade-in">
          <h1>📝 Edit Post</h1>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.5rem' }}>
            Update your post. Note: The AI summary will not be regenerated.
          </p>
        </div>

        <div className="auth-card animate-slide-up" style={{ maxWidth: '100%' }}>
          <PostForm mode="edit" post={post} />
        </div>
      </div>
    </div>
  );
}
