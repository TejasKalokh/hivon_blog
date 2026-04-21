'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { redirect } from 'next/navigation';

/**
 * Sign up a new user with email, password, and name.
 * The database trigger auto-creates a user profile with role='viewer'.
 */
export async function signUp(formData) {
  const supabase = await createClient();

  const name = formData.get('name')?.trim();
  const email = formData.get('email')?.trim();
  const password = formData.get('password');

  // Input validation
  if (!name || name.length < 2) {
    return { error: 'Name must be at least 2 characters' };
  }
  if (!email || !email.includes('@')) {
    return { error: 'Please enter a valid email address' };
  }
  if (!password || password.length < 6) {
    return { error: 'Password must be at least 6 characters' };
  }

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name, // Stored in raw_user_meta_data, used by trigger
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  return { success: 'Account created! Please check your email to confirm your account.' };
}

/**
 * Sign in with email and password.
 */
export async function signIn(formData) {
  const supabase = await createClient();

  const email = formData.get('email')?.trim();
  const password = formData.get('password');
  const redirectTo = formData.get('redirectTo') || '/blog';

  if (!email || !password) {
    return { error: 'Email and password are required' };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  redirect(redirectTo);
}

/**
 * Sign out the current user.
 */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/');
}

/**
 * Get the current authenticated user with their profile data.
 * Uses getUser() (server-validated) instead of getSession() for security.
 * @returns {{ user: object|null, profile: object|null }}
 */
export async function getCurrentUser() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, profile: null };
  }

  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single();

  return { user, profile };
}

/**
 * Upgrade the current user's role from viewer to author.
 * - Only viewers can use this (already authors/admins are blocked)
 * - Users can NEVER self-promote to admin (admin is assigned manually or by another admin)
 */
export async function upgradeToAuthor() {
  const supabase = await createClient();

  // Authenticate server-side
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'You must be logged in' };
  }

  // Fetch current role from DB — never trust client
  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single();

  if (!profile) {
    return { error: 'Profile not found' };
  }

  if (profile.role !== 'viewer') {
    return { error: `You are already ${profile.role === 'author' ? 'an author' : 'an admin'}` };
  }

  // Use admin client to bypass RLS (which silently blocks role updates)
  // Server-side validation above ensures only viewer → author is allowed
  const adminClient = createAdminClient();
  const { error } = await adminClient
    .from('users')
    .update({ role: 'author' })
    .eq('id', user.id);

  if (error) {
    console.error('Role upgrade failed:', error.message);
    return { error: 'Failed to upgrade role. Please try again.' };
  }

  return { success: true };
}
