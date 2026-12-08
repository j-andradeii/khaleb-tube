/**
 * useSignIn
 *
 * Sign-in mutation. On success the user is already in `useUserStore`; the `self` query cache is seeded
 * with it so screens reading `useSelf` don't refetch.
 */

'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/lib/query-keys';
import { authService } from '@/services/auth.service';
import type { ApiError } from '@/models/api.types';
import type { LoginCredentials, UserDto } from '@/models/auth.types';

export const useSignIn = () => {
  const queryClient = useQueryClient();

  return useMutation<UserDto, ApiError, LoginCredentials>({
    mutationFn: authService.signIn,
    onSuccess: (user) => {
      queryClient.setQueryData(QUERY_KEYS.self(), user);
    },
  });
};
