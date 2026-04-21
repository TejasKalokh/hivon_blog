'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

/**
 * Admin role change actions for the users table.
 * Uses client-side Supabase call but the actual update
 * is validated by RLS policies (only admins can manage).
 */
export default function AdminActions({ userId, currentRole }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const changeRole = async (newRole) => {
    if (loading) return;
    if (newRole === currentRole) return;

    const confirmed = window.confirm(
      `Are you sure you want to change this user's role to "${newRole}"?`
    );
    if (!confirmed) return;

    setLoading(true);

    try {
      const response = await fetch('/api/admin/change-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, newRole }),
      });

      const result = await response.json();

      if (!response.ok) {
        alert(result.error || 'Failed to change role');
      } else {
        router.refresh();
      }
    } catch (error) {
      alert('An error occurred');
    }

    setLoading(false);
  };

  return (
    <div style={{ display: 'flex', gap: '0.25rem' }}>
      {['viewer', 'author', 'admin'].map((role) => (
        <button
          key={role}
          onClick={() => changeRole(role)}
          className={`btn btn-sm ${role === currentRole ? 'btn-primary' : 'btn-ghost'}`}
          disabled={loading || role === currentRole}
          style={{ textTransform: 'capitalize', fontSize: '0.7rem' }}
        >
          {role}
        </button>
      ))}
    </div>
  );
}
