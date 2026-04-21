import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { NextResponse } from 'next/server';

/**
 * API route for admin role management.
 * Uses service_role client to bypass RLS for role updates.
 * Validates that the requesting user is an admin server-side.
 */
export async function POST(request) {
  try {
    const supabase = await createClient();

    // 1. Verify the requesting user is an admin — NEVER trust the client
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!profile || profile.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    // 2. Parse and validate request body
    const { userId, newRole } = await request.json();

    if (!userId || !newRole) {
      return NextResponse.json({ error: 'userId and newRole are required' }, { status: 400 });
    }

    if (!['viewer', 'author', 'admin'].includes(newRole)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }

    // 3. Use admin client to update role (bypasses RLS)
    const adminClient = createAdminClient();
    const { error } = await adminClient
      .from('users')
      .update({ role: newRole })
      .eq('id', userId);

    if (error) {
      console.error('Role change failed:', error.message);
      return NextResponse.json({ error: 'Failed to update role' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Admin API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
