'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { generateSummary } from '@/lib/ai';
import { redirect } from 'next/navigation';

/**
 * Create a new blog post.
 * - Validates user role server-side (author/admin only)
 * - Uploads image to Supabase Storage
 * - Generates AI summary ONCE at creation
 * - Stores everything in a single transaction-like flow
 */
export async function createPost(formData) {
  const supabase = await createClient();

  // 1. Authenticate and authorize — NEVER trust client-side role
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'You must be logged in to create a post' };
  }

  // Fetch role from database, not from client
  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single();

  if (!profile || !['author', 'admin'].includes(profile.role)) {
    return { error: 'Only authors and admins can create posts' };
  }

  // 2. Validate inputs
  const title = formData.get('title')?.trim();
  const body = formData.get('body')?.trim();
  const imageFile = formData.get('image');

  if (!title || title.length < 3) {
    return { error: 'Title must be at least 3 characters' };
  }
  if (!body || body.length < 10) {
    return { error: 'Post body must be at least 10 characters' };
  }

  // 3. Upload image if provided
  let imageUrl = null;
  if (imageFile && imageFile.size > 0) {
    // Validate image file
    const MAX_SIZE = 5 * 1024 * 1024; // 5MB
    const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

    if (!ALLOWED_TYPES.includes(imageFile.type)) {
      return { error: 'Invalid image type. Allowed: JPEG, PNG, WebP, GIF' };
    }
    if (imageFile.size > MAX_SIZE) {
      return { error: 'Image too large. Maximum size is 5MB' };
    }

    const fileExt = imageFile.name.split('.').pop();
    const fileName = `${user.id}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('post-images')
      .upload(fileName, imageFile);

    if (uploadError) {
      console.error('Image upload failed:', uploadError.message);
      return { error: 'Failed to upload image. Please try again.' };
    }

    const { data: urlData } = supabase.storage
      .from('post-images')
      .getPublicUrl(fileName);

    imageUrl = urlData.publicUrl;
  }

  // 4. Generate AI summary BEFORE inserting the post
  // This ensures no post exists without a summary
  const summary = await generateSummary(title, body);

  // 5. Insert the post with summary in one operation
  const { data: post, error: insertError } = await supabase
    .from('posts')
    .insert({
      title,
      body,
      image_url: imageUrl,
      author_id: user.id,
      summary,
    })
    .select('id')
    .single();

  if (insertError) {
    console.error('Post creation failed:', insertError.message);
    return { error: 'Failed to create post. Please try again.' };
  }

  redirect(`/blog/${post.id}`);
}

/**
 * Update an existing blog post.
 * - Authors can edit their own posts only
 * - Admins can edit any post
 * - Does NOT regenerate AI summary (per cost optimization)
 */
export async function updatePost(formData) {
  const supabase = await createClient();

  // 1. Authenticate and authorize server-side
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'You must be logged in to edit a post' };
  }

  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single();

  if (!profile || !['author', 'admin'].includes(profile.role)) {
    return { error: 'You do not have permission to edit posts' };
  }

  const postId = formData.get('postId');
  const title = formData.get('title')?.trim();
  const body = formData.get('body')?.trim();
  const imageFile = formData.get('image');

  if (!postId) {
    return { error: 'Post ID is required' };
  }
  if (!title || title.length < 3) {
    return { error: 'Title must be at least 3 characters' };
  }
  if (!body || body.length < 10) {
    return { error: 'Post body must be at least 10 characters' };
  }

  // 2. Verify ownership (author can only edit own posts)
  const { data: existingPost } = await supabase
    .from('posts')
    .select('author_id')
    .eq('id', postId)
    .single();

  if (!existingPost) {
    return { error: 'Post not found' };
  }

  if (profile.role === 'author' && existingPost.author_id !== user.id) {
    return { error: 'You can only edit your own posts' };
  }

  // 3. Handle image upload if new image provided
  const updateData = { title, body };

  if (imageFile && imageFile.size > 0) {
    const MAX_SIZE = 5 * 1024 * 1024;
    const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

    if (!ALLOWED_TYPES.includes(imageFile.type)) {
      return { error: 'Invalid image type. Allowed: JPEG, PNG, WebP, GIF' };
    }
    if (imageFile.size > MAX_SIZE) {
      return { error: 'Image too large. Maximum size is 5MB' };
    }

    const fileExt = imageFile.name.split('.').pop();
    const fileName = `${user.id}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('post-images')
      .upload(fileName, imageFile);

    if (uploadError) {
      return { error: 'Failed to upload image. Please try again.' };
    }

    const { data: urlData } = supabase.storage
      .from('post-images')
      .getPublicUrl(fileName);

    updateData.image_url = urlData.publicUrl;
  }

  // 4. Update post — NOTE: summary is NOT regenerated
  const { error: updateError } = await supabase
    .from('posts')
    .update(updateData)
    .eq('id', postId);

  if (updateError) {
    console.error('Post update failed:', updateError.message);
    return { error: 'Failed to update post. Please try again.' };
  }

  redirect(`/blog/${postId}`);
}

/**
 * Delete a blog post.
 * - Authors can delete their own posts
 * - Admins can delete any post
 */
export async function deletePost(postId) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'You must be logged in' };
  }

  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single();

  if (!profile || !['author', 'admin'].includes(profile.role)) {
    return { error: 'You do not have permission to delete posts' };
  }

  // Verify ownership for authors
  const { data: post } = await supabase
    .from('posts')
    .select('author_id')
    .eq('id', postId)
    .single();

  if (!post) {
    return { error: 'Post not found' };
  }

  if (profile.role === 'author' && post.author_id !== user.id) {
    return { error: 'You can only delete your own posts' };
  }

  const { error } = await supabase.from('posts').delete().eq('id', postId);

  if (error) {
    return { error: 'Failed to delete post' };
  }

  redirect('/blog');
}

/**
 * Get paginated posts with optional search.
 * Server-side pagination and search via query params.
 * @param {{ search?: string, page?: number, limit?: number }} options
 */
export async function getPosts({ search = '', page = 1, limit = 9 } = {}) {
  const supabase = await createClient();

  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from('posts')
    .select('*, author:users!posts_author_id_fkey(id, name, avatar_url)', {
      count: 'exact',
    })
    .order('created_at', { ascending: false })
    .range(from, to);

  // Search by title or body (case-insensitive)
  if (search) {
    query = query.or(
      `title.ilike.%${search}%,body.ilike.%${search}%`
    );
  }

  const { data: posts, count, error } = await query;

  if (error) {
    console.error('Failed to fetch posts:', error.message);
    return { posts: [], totalPages: 0, error: error.message };
  }

  const totalPages = Math.ceil((count || 0) / limit);

  return { posts: posts || [], totalPages, currentPage: page };
}

/**
 * Get a single post by ID with author info.
 */
export async function getPost(id) {
  const supabase = await createClient();

  const { data: post, error } = await supabase
    .from('posts')
    .select('*, author:users!posts_author_id_fkey(id, name, email, avatar_url, role)')
    .eq('id', id)
    .single();

  if (error) {
    return { post: null, error: error.message };
  }

  return { post };
}
