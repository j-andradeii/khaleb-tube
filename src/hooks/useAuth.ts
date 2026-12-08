/**
 * useAuth
 *
 * Auth state and actions for components: the user, whether signed in, role checks and sign-out.
 */

'use client';

import { useCallback } from 'react';
import { useUserStore, selectUser, selectIsAuthenticated } from '@/stores/user.store';
import { authService } from '@/services/auth.service';

export const useAuth = () => {
  const user = useUserStore(selectUser);
  const isAuthenticated = useUserStore(selectIsAuthenticated);

  const hasRole = useCallback(
    (roles: readonly string[]): boolean => (user?.role ? roles.includes(user.role) : false),
    [user],
  );

  return {
    user,
    isAuthenticated,
    hasRole,
    signOut: authService.signOut,
  };
};
