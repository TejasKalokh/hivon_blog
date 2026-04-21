import { createClient } from '@supabase/supabase-js';

/**
 * Creates a Supabase admin client using the service_role key.
 * WARNING: This client bypasses RLS — use ONLY on the server for admin operations.
 * NEVER expose this in client-side code.
 */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
