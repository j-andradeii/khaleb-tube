/**
 * AppShell
 *
 * The signed-in frame for `(protected)` pages: the parent portal in the kids look. Top bar with the logo, a
 * "Grown-ups" badge, the portal nav and sign out. On phones the nav becomes a bottom tab bar (`PortalNav`),
 * so the top bar stays one tidy row and every action is in thumb reach. Content sits in the same TV-aware
 * container as the kids pages.
 */

'use client';

import '@/styles/kids.css';
import React from 'react';
import { Button } from 'primereact/button';
import { BrandLogo, kidsButton } from '@/components/kids';
import { useAuth } from '@/hooks/useAuth';
import { ICON_CONSTANTS } from '@/core/constants';
import { Messages } from '@/core/messages';
import { cx } from '@/core/utils';
import { PortalNav } from './PortalNav';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { user, signOut } = useAuth();

  return (
    <div className="kids-backdrop min-h-screen font-kids text-foreground">
      <header className="sticky top-0 z-40 bg-surface text-foreground shadow-[var(--shadow-chunky)]">
        <div className="kids-container flex h-[4.5rem] items-center gap-3">
          <BrandLogo />
          <span className="shrink-0 rounded-full bg-sun px-3 py-1 font-display text-sm font-semibold text-on-sun">{Messages.MESSAGE_GROWN_UPS}</span>
          <PortalNav variant="bar" className="mx-auto hidden md:block" />
          <div className="ml-auto flex items-center gap-2 md:ml-0">
            {user && <span className="hidden max-w-48 truncate text-sm font-semibold text-muted lg:inline">{user.email}</span>}
            <Button
              type="button"
              label={Messages.MESSAGE_SIGN_OUT}
              icon={ICON_CONSTANTS.LOGOUT}
              onClick={() => void signOut()}
              aria-label={Messages.MESSAGE_SIGN_OUT}
              // Icon only on phones, so the top bar stays one row
              className={cx(kidsButton('chip', 'sm'), 'shadow-none max-sm:px-3 max-sm:[&_.p-button-label]:hidden')}
            />
          </div>
        </div>
      </header>

      {/* Bottom padding on phones keeps the last item clear of the tab bar */}
      <main className="kids-container py-5 max-md:pb-28 sm:py-6">{children}</main>

      <PortalNav
        variant="tabs"
        className="fixed inset-x-0 bottom-0 z-40 bg-surface pb-[env(safe-area-inset-bottom)] pt-1 text-foreground shadow-[0_-2px_10px_rgba(15,15,15,0.08)] md:hidden"
      />
    </div>
  );
}
