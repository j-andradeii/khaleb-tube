/**
 * AuthGuard
 *
 * Client-side protection for `(protected)` layouts. `src/proxy.ts` redirects requests without a session
 * cookie at the edge; this guard confirms the session with `GET self`, hydrates the user store, and checks
 * roles. RoleGuard hides a section from users without a role.
 */

'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useUserStore, selectIsAuthenticated, selectUserRole } from '@/stores/user.store';
import { authService } from '@/services/auth.service';
import { ICON_CONSTANTS, ROUTES } from '@/core/constants';
import { Messages } from '@/core/messages';
import { PageSpinner } from '@/components/ui/Spinner';

export interface AuthGuardProps {
  children: React.ReactNode;
  /** Roles allowed through; omit to allow any signed-in user. */
  roles?: readonly string[];
  /** Where an unauthenticated user goes (default `ROUTES.SIGNIN`). */
  redirectTo?: string;
}

type GuardStatus = 'checking' | 'authorized' | 'redirecting';

export function AuthGuard({ children, roles, redirectTo = ROUTES.SIGNIN }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useUserStore(selectIsAuthenticated);
  const role = useUserStore(selectUserRole);
  const [status, setStatus] = useState<GuardStatus>('checking');

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      // The persisted profile is enough to render; an expired cookie surfaces as a 401 on the first call
      const signedIn = isAuthenticated || (await authService.getSelf()) !== null;
      if (cancelled) return;

      if (!signedIn) {
        setStatus('redirecting');
        router.replace(`${redirectTo}?returnUrl=${encodeURIComponent(pathname)}`);
        return;
      }
      if (roles?.length && (!role || !roles.includes(role))) {
        setStatus('redirecting');
        router.replace(ROUTES.DASHBOARD);
        return;
      }
      setStatus('authorized');
    };

    check();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, role, roles, router, redirectTo, pathname]);

  if (status === 'checking') return <PageSpinner label={Messages.MESSAGE_AUTHENTICATING} />;
  if (status === 'redirecting') return <PageSpinner label={Messages.MESSAGE_REDIRECTING} />;
  return <>{children}</>;
}

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: readonly string[];
  fallback?: React.ReactNode;
}

export function RoleGuard({ children, allowedRoles, fallback }: RoleGuardProps) {
  const role = useUserStore(selectUserRole);
  if (role && allowedRoles.includes(role)) return <>{children}</>;

  return (
    fallback ?? (
      <div className="flex min-h-[400px] items-center justify-center text-center">
        <div>
          <i className={`${ICON_CONSTANTS.LOCK} mb-4 text-4xl text-muted`} aria-hidden />
          <h2 className="mb-2 text-xl font-semibold text-foreground">{Messages.HEADER_ACCESS_DENIED}</h2>
          <p className="text-muted">{Messages.MESSAGE_UNAUTHORIZED}</p>
        </div>
      </div>
    )
  );
}
