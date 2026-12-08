/**
 * DashboardClient
 *
 * Placeholder dashboard: greets the signed-in user. Replace with widgets backed by `hooks/queries`.
 */

'use client';

import React from 'react';
import { useAuth } from '@/hooks/useAuth';

export default function DashboardClient() {
  const { user } = useAuth();

  return (
    <section className="rounded-[var(--radius-card)] border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
      <h1 className="mb-2 text-2xl font-semibold">Dashboard</h1>
      <p className="text-muted">{user ? `Signed in as ${user.email}.` : 'Signed in.'}</p>
    </section>
  );
}
