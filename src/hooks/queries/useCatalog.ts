/**
 * useCatalog
 *
 * The sheet-backed video list from `GET /api/catalog`. Every page that shows or plays a video reads this, so
 * nothing outside the list can appear. `useReloadCatalog` refetches it (the grown-ups "Reload video list").
 */

'use client';

import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/lib/query-keys';
import { apiClient } from '@/services/api-client';
import type { CatalogDto } from '@/models/catalog.types';

export const useCatalog = () =>
  useQuery({
    queryKey: QUERY_KEYS.catalog(),
    queryFn: () => apiClient.get<CatalogDto>('catalog'),
  });

export const useReloadCatalog = () => {
  const queryClient = useQueryClient();
  return useCallback(() => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.catalog() }), [queryClient]);
};
