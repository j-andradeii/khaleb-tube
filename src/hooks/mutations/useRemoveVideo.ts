/**
 * useRemoveVideo
 *
 * Removes a video from a category tab (`DELETE /api/parent/videos`) and refreshes the catalog.
 */

'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { buildQueryString } from '@/core/utils';
import { QUERY_KEYS } from '@/lib/query-keys';
import { apiClient } from '@/services/api-client';
import type { ApiError } from '@/models/api.types';
import type { LibraryVideoInput } from '@/models/schemas/parent.schema';

export const useRemoveVideo = () => {
  const queryClient = useQueryClient();
  return useMutation<{ ok: true }, ApiError, LibraryVideoInput>({
    mutationFn: (input) => apiClient.delete<{ ok: true }>(`parent/videos?${buildQueryString({ ...input })}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.catalog() }),
  });
};
