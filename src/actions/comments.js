'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

/**
 * Add a comment to a post.
 * Only authenticated users (viewers and above) can comment.
 */
export async function addComment(formData) {
  const supabase = await createClient();

  // Authenticate server-side
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'You must be logged in to comment' };
  }

  const postId = formData.get('postId');
  const commentText = formData.get('commentText')?.trim();

  if (!postId) {
    return { error: 'Post ID is required' };
  }
  if (!commentText || commentText.length < 1) {
    return { error: 'Comment cannot be empty' };
  }
  if (commentText.length > 2000) {
    return { error: 'Comment must be less than 2000 characters' };
  }

  // Verify the post exists
  const { data: post } = await supabase
    .from('posts')
    .select('id')
    .eq('id', postId)
    .single();

  if (!post) {
    return { error: 'Post not found' };
  }

  const { error } = await supabase.from('comments').insert({
    post_id: postId,
    user_id: user.id,
    comment_text: commentText,
  });

  if (error) {
    console.error('Failed to add comment:', error.message);
    return { error: 'Failed to add comment. Please try again.' };
  }

  revalidatePath(`/blog/${postId}`);
  return { success: true };
}

/**
 * Delete a comment.
 * Users can delete their own comments. Admins can delete any comment.
 */
export async function deleteComment(commentId, postId) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'You must be logged in' };
  }

  // Fetch user role from DB — never trust client
  const { data: profile } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single();

  // Fetch the comment to verify ownership
  const { data: comment } = await supabase
    .from('comments')
    .select('user_id')
    .eq('id', commentId)
    .single();

  if (!comment) {
    return { error: 'Comment not found' };
  }

  // Only the comment author or an admin can delete
  if (comment.user_id !== user.id && profile?.role !== 'admin') {
    return { error: 'You do not have permission to delete this comment' };
  }

  const { error } = await supabase
    .from('comments')
    .delete()
    .eq('id', commentId);

  if (error) {
    return { error: 'Failed to delete comment' };
  }

  revalidatePath(`/blog/${postId}`);
  return { success: true };
}

/**
 * Get comments for a specific post with user info.
 */
export async function getComments(postId) {
  const supabase = await createClient();

  const { data: comments, error } = await supabase
    .from('comments')
    .select('*, user:users!comments_user_id_fkey(id, name, avatar_url, role)')
    .eq('post_id', postId)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Failed to fetch comments:', error.message);
    return { comments: [], error: error.message };
  }

  return { comments: comments || [] };
}
