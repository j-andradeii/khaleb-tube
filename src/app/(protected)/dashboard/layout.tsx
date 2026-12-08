/**
 * Dashboard Layout
 *
 * Signed-in area: `AuthGuard` confirms the session, `AppShell` draws the frame.
 */

'use client';

import React from 'react';
import { AuthGuard } from '@/guards/AuthGuard';
import { AppShell } from '@/components/layout/AppShell';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <AppShell>{children}</AppShell>
    </AuthGuard>
  );
}
