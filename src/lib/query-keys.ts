/**
 * Query Keys
 *
 * Every TanStack Query key comes from this factory, so a mutation can invalidate exactly what it changes.
 * Add one entry per resource: list keys are prefixes of their detail keys.
 */

export const QUERY_KEYS = {
  // Auth
  self: () => ['self'] as const,

  // The sheet-backed video list (GET /api/catalog)
  catalog: () => ['catalog'] as const,

  // Parent portal YouTube search, one entry per query
  youtubeSearch: (query: string) => ['youtube-search', query] as const,

  // Example resource: copy this pair for each new one
  // items: (params?: Record<string, unknown>) => (params ? (['items', params] as const) : (['items'] as const)),
  // item: (id: string) => ['items', id] as const,
} as const;
