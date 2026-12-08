/**
 * AppShell
 *
 * The signed-in frame for `(protected)` pages: top bar with the app name, the user's name and sign-out,
 * and a centred content area.
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from 'primereact/button';
import { useAuth } from '@/hooks/useAuth';
import { config } from '@/core/config';
import { ICON_CONSTANTS, ROUTES } from '@/core/constants';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { user, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link href={ROUTES.DASHBOARD} className="font-semibold">
            {config.app.name}
          </Link>
          <div className="flex items-center gap-3">
            {user && <span className="hidden text-sm text-muted sm:inline">{`${user.first_name} ${user.last_name}`}</span>}
            <Button
              type="button"
              label="Sign out"
              icon={ICON_CONSTANTS.LOGOUT}
              size="small"
              text
              onClick={() => void signOut()}
            />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
