/**
 * useAddVideo
 *
 * Adds a video to a category tab (`POST /api/parent/videos`) and refreshes the catalog, which the portal and
 * the kids app both read.
 */

'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/lib/query-keys';
import { apiClient } from '@/services/api-client';
import type { ApiError } from '@/models/api.types';
import type { AddVideoResponse } from '@/models/catalog.types';
import type { LibraryVideoInput } from '@/models/schemas/parent.schema';

export const useAddVideo = () => {
  const queryClient = useQueryClient();
  return useMutation<AddVideoResponse, ApiError, LibraryVideoInput>({
    mutationFn: (body) => apiClient.post<AddVideoResponse>('parent/videos', body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.catalog() }),
  });
};
