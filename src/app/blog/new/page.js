import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/actions/auth';
import PostForm from '@/components/PostForm';

export const metadata = {
  title: 'Write New Post — HivonBlog',
  description: 'Create a new blog post with AI-powered summary generation.',
};

export default async function NewPostPage() {
  const { user, profile } = await getCurrentUser();

  // Server-side authorization: only authors and admins
  if (!user || !profile) {
    redirect('/auth/login?redirectTo=/blog/new');
  }

  if (!['author', 'admin'].includes(profile.role)) {
    redirect('/become-author');
  }

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: '720px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }} className="animate-fade-in">
          <h1>✏️ Write New Post</h1>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.5rem' }}>
            Share your thoughts with the world. An AI summary will be generated automatically.
          </p>
        </div>

        <div className="auth-card animate-slide-up" style={{ maxWidth: '100%' }}>
          <PostForm mode="create" />
        </div>
      </div>
    </div>
  );
}
