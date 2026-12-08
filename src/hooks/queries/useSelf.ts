/**
 * useSelf
 *
 * The signed-in user from `GET self` (also written to `useUserStore` by `authService.getSelf`).
 */

'use client';

import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/lib/query-keys';
import { authService } from '@/services/auth.service';

export const useSelf = (enabled: boolean = true) =>
  useQuery({
    queryKey: QUERY_KEYS.self(),
    queryFn: authService.getSelf,
    enabled,
  });
