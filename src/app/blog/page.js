import { Suspense } from 'react';
import { getPosts } from '@/actions/posts';
import PostCard from '@/components/PostCard';
import SearchBar from '@/components/SearchBar';
import Pagination from '@/components/Pagination';

export const metadata = {
  title: 'Blog — HivonBlog',
  description: 'Browse all blog posts with AI-generated summaries. Search and discover great content.',
};

export default async function BlogPage({ searchParams }) {
  const params = await searchParams;
  const search = params?.search || '';
  const page = parseInt(params?.page) || 1;

  let posts = [];
  let totalPages = 0;
  let currentPage = page;

  try {
    const result = await getPosts({ search, page, limit: 9 });
    posts = result.posts;
    totalPages = result.totalPages;
    currentPage = result.currentPage;
  } catch (error) {
    console.warn('Could not fetch posts:', error.message);
  }

  return (
    <div className="page-wrapper">
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ marginBottom: '0.5rem' }}>Blog</h1>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            Discover articles with AI-powered summaries
          </p>
        </div>

        <Suspense fallback={<div className="loading-page"><div className="spinner"></div></div>}>
          <SearchBar />
        </Suspense>

        {search && (
          <p style={{
            textAlign: 'center',
            color: 'var(--color-text-muted)',
            marginBottom: '1.5rem',
            fontSize: 'var(--font-size-sm)',
          }}>
            {posts.length} result{posts.length !== 1 ? 's' : ''} for &ldquo;{search}&rdquo;
          </p>
        )}

        {posts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <h3 className="empty-state-title">No posts found</h3>
            <p className="empty-state-text">
              {search
                ? 'Try a different search term.'
                : 'No posts have been published yet. Be the first to write one!'}
            </p>
          </div>
        ) : (
          <>
            <div className="posts-grid">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              basePath="/blog"
              searchParams={{ search }}
            />
          </>
        )}
      </div>
    </div>
  );
}
