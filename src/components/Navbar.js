'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { getInitials, getRoleBadgeClass } from '@/lib/utils';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let subscription;

    async function init() {
      try {
        const supabase = createClient();

        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          setUser(user);
          const { data } = await supabase
            .from('users')
            .select('*')
            .eq('id', user.id)
            .single();
          setProfile(data);
        }

        const { data: authListener } = supabase.auth.onAuthStateChange(
          async (event, session) => {
            if (event === 'SIGNED_IN' && session?.user) {
              setUser(session.user);
              const { data } = await supabase
                .from('users')
                .select('*')
                .eq('id', session.user.id)
                .single();
              setProfile(data);
            } else if (event === 'SIGNED_OUT') {
              setUser(null);
              setProfile(null);
            }
          }
        );
        subscription = authListener.subscription;
      } catch (error) {
        // Supabase not configured — render as logged out
        console.warn('Supabase not configured:', error.message);
      }
      setLoading(false);
    }

    init();

    return () => {
      if (subscription) subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  const isActive = (path) => pathname === path;

  return (
    <nav className="navbar" id="main-navbar">
      <div className="navbar-inner">
        <Link href="/" className="navbar-logo">
          HivonBlog
        </Link>

        <button
          className="navbar-mobile-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
          id="mobile-menu-toggle"
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <ul className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <li>
            <Link
              href="/blog"
              className={`navbar-link ${isActive('/blog') ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
              id="nav-blog"
            >
              Blog
            </Link>
          </li>

          {profile && ['author', 'admin'].includes(profile.role) && (
            <li>
              <Link
                href="/blog/new"
                className={`navbar-link ${isActive('/blog/new') ? 'active' : ''}`}
                onClick={() => setMenuOpen(false)}
                id="nav-new-post"
              >
                ✏️ Write
              </Link>
            </li>
          )}

          {profile && profile.role === 'viewer' && (
            <li>
              <Link
                href="/become-author"
                className="navbar-link"
                onClick={() => setMenuOpen(false)}
                id="nav-become-author"
              >
                🚀 Become Author
              </Link>
            </li>
          )}

          {profile?.role === 'admin' && (
            <li>
              <Link
                href="/admin"
                className={`navbar-link ${isActive('/admin') ? 'active' : ''}`}
                onClick={() => setMenuOpen(false)}
                id="nav-admin"
              >
                ⚙️ Admin
              </Link>
            </li>
          )}

          {!loading && !user && (
            <>
              <li>
                <Link
                  href="/auth/login"
                  className="navbar-link"
                  onClick={() => setMenuOpen(false)}
                  id="nav-login"
                >
                  Log In
                </Link>
              </li>
              <li>
                <Link
                  href="/auth/signup"
                  className="btn btn-primary btn-sm"
                  onClick={() => setMenuOpen(false)}
                  id="nav-signup"
                >
                  Sign Up
                </Link>
              </li>
            </>
          )}

          {!loading && user && profile && (
            <li className="navbar-user">
              <div className="navbar-avatar">
                {getInitials(profile.name)}
              </div>
              <span className="navbar-username">{profile.name}</span>
              <span className={`badge ${getRoleBadgeClass(profile.role)}`}>
                {profile.role}
              </span>
              <button
                onClick={handleSignOut}
                className="btn btn-ghost btn-sm"
                id="nav-signout"
              >
                Sign Out
              </button>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
}
