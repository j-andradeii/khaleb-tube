/**
 * useYouTubeSearch
 *
 * Parent portal search (`GET /api/parent/youtube/search`): words or a pasted link. Runs only for a non-empty
 * query; results stay fresh for a few minutes, matching the server cache.
 */

'use client';

import { useQuery } from '@tanstack/react-query';
import { PARENT } from '@/core/constants';
import { buildQueryString } from '@/core/utils';
import { QUERY_KEYS } from '@/lib/query-keys';
import { apiClient } from '@/services/api-client';
import type { ApiError } from '@/models/api.types';
import type { VideoSearchResponse } from '@/models/catalog.types';

export const useYouTubeSearch = (query: string) =>
  useQuery<VideoSearchResponse, ApiError>({
    queryKey: QUERY_KEYS.youtubeSearch(query),
    queryFn: () => apiClient.get<VideoSearchResponse>(`parent/youtube/search?${buildQueryString({ q: query })}`),
    enabled: query.length > 0,
    staleTime: PARENT.SEARCH_CACHE_MS,
    // A missing API key (503) or an unembeddable link (422) won't change on a retry
    retry: false,
  });
