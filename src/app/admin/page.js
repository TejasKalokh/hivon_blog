import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/actions/auth';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { formatDate, getRoleBadgeClass } from '@/lib/utils';
import AdminActions from './AdminActions';

export const metadata = {
  title: 'Admin Dashboard — HivonBlog',
};

export default async function AdminPage() {
  const { user, profile } = await getCurrentUser();

  // Strict server-side authorization
  if (!user || !profile || profile.role !== 'admin') {
    redirect('/blog');
  }

  const supabase = await createClient();

  // Fetch stats
  const [
    { count: totalPosts },
    { count: totalComments },
    { count: totalUsers },
  ] = await Promise.all([
    supabase.from('posts').select('*', { count: 'exact', head: true }),
    supabase.from('comments').select('*', { count: 'exact', head: true }),
    supabase.from('users').select('*', { count: 'exact', head: true }),
  ]);

  // Fetch all posts with author info
  const { data: posts } = await supabase
    .from('posts')
    .select('id, title, created_at, author:users!posts_author_id_fkey(name)')
    .order('created_at', { ascending: false })
    .limit(20);

  // Fetch recent comments
  const { data: comments } = await supabase
    .from('comments')
    .select(
      'id, comment_text, created_at, post_id, user:users!comments_user_id_fkey(name, role)'
    )
    .order('created_at', { ascending: false })
    .limit(20);

  // Fetch all users (using admin client to get full list)
  const adminClient = createAdminClient();
  const { data: users } = await adminClient
    .from('users')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="admin-header animate-fade-in">
          <h1>⚙️ Admin Dashboard</h1>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.5rem' }}>
            Manage posts, comments, and users
          </p>
        </div>

        {/* Stats */}
        <div className="admin-stats animate-slide-up">
          <div className="stat-card">
            <div className="stat-value">{totalPosts || 0}</div>
            <div className="stat-label">Total Posts</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{totalComments || 0}</div>
            <div className="stat-label">Total Comments</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{totalUsers || 0}</div>
            <div className="stat-label">Total Users</div>
          </div>
        </div>

        {/* Users Management */}
        <div className="admin-section">
          <h2 className="admin-section-title">👥 Users ({users?.length || 0})</h2>
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table" id="admin-users-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users?.map((u) => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>
                      {u.name}
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge ${getRoleBadgeClass(u.role)}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>{formatDate(u.created_at)}</td>
                    <td>
                      <AdminActions userId={u.id} currentRole={u.role} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Posts Management */}
        <div className="admin-section">
          <h2 className="admin-section-title">📝 Recent Posts ({totalPosts || 0})</h2>
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table" id="admin-posts-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts?.map((post) => (
                  <tr key={post.id}>
                    <td style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>
                      <Link
                        href={`/blog/${post.id}`}
                        style={{ color: 'var(--color-accent)' }}
                      >
                        {post.title}
                      </Link>
                    </td>
                    <td>{post.author?.name}</td>
                    <td>{formatDate(post.created_at)}</td>
                    <td>
                      <Link
                        href={`/blog/edit/${post.id}`}
                        className="btn btn-ghost btn-sm"
                      >
                        ✏️ Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Comments Management */}
        <div className="admin-section">
          <h2 className="admin-section-title">💬 Recent Comments ({totalComments || 0})</h2>
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table" id="admin-comments-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Comment</th>
                  <th>Date</th>
                  <th>Post</th>
                </tr>
              </thead>
              <tbody>
                {comments?.map((comment) => (
                  <tr key={comment.id}>
                    <td style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>
                      {comment.user?.name}
                    </td>
                    <td style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {comment.comment_text}
                    </td>
                    <td>{formatDate(comment.created_at)}</td>
                    <td>
                      <Link
                        href={`/blog/${comment.post_id}`}
                        className="btn btn-ghost btn-sm"
                      >
                        View →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
