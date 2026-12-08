/**
 * Query Client
 *
 * TanStack Query defaults for the whole app. Used only by the client-side `QueryProvider`.
 */

import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000, // 1 minute before a background refetch
      gcTime: 5 * 60_000, // 5 minutes in cache after the last observer unmounts
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0, // never replay a write
    },
  },
});
