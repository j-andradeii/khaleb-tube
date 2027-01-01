---
name: api-client
description: |
  Data access: apiClient (target 'app' | 'api'), ApiResponse / ApiError, QUERY_KEYS, queryClient defaults,
  query hooks in hooks/queries, mutation hooks in hooks/mutations, cache invalidation and loading state.

  Use when: adding or changing a call to the external API or a route handler, a query or mutation hook, a
  query key, caching, or loading/error display.

  Keywords: apiClient, fetch, target api, ApiError, ApiResponse, useQuery, useMutation, QUERY_KEYS,
  invalidateQueries, setQueryData, staleTime, loading store, 401, refresh, Retry-After
---

# API client and server state

`src/services/api-client.ts` is the only place that calls `fetch`. Hooks wrap it in TanStack Query.

## The rules

1. **Every HTTP call goes through `apiClient`** (`get/post/put/patch/delete/raw`). `{ target: 'api' }` for the
   external API (`config.api.url`); the default `'app'` calls this app's `/api/*` route handlers.
   *Why:* one place for cookies, errors, refresh, timeout and the loading count.
2. **Response types:** the external API wraps payloads as `ApiResponse<T>` (`{ data, statusCode }`); DTOs
   live in `models/*.types.ts`. Errors are thrown as `ApiError` (`message`, `status`, `errors`, `retryAfter`).
3. **Reads are query hooks** in `hooks/queries/use<Name>.ts`: `useQuery({ queryKey: QUERY_KEYS.x(...),
   queryFn })`, exported from `hooks/queries/index.ts`. Components never call `apiClient` directly.
4. **Writes are mutation hooks** in `hooks/mutations/use<Verb><Name>.ts`, typed
   `useMutation<TData, ApiError, TVars>`. **Every mutation invalidates (or `setQueryData`s) the keys it
   changes** in `onSuccess`. Navigation and toasts go in the caller's `mutate(vars, { onSuccess })`.
5. **Query keys come from `QUERY_KEYS`** in `lib/query-keys.ts`; list keys are prefixes of detail keys
   (`['items']` → `['items', id]`) so one invalidation covers both.
6. **Defaults** (`lib/query-client.ts`): `staleTime` 60 s, `gcTime` 5 min, query `retry: 1`, no refetch on
   focus, mutations never retry. Override per hook only with a reason in a comment.
7. **401** on a non-`auth*` endpoint → one `POST /api/auth/refresh` (this app's handler) → retry once → else
   sign out locally and go to sign-in. Don't add another 401 handler.
8. **Server-side third-party calls** (Google Sheets, YouTube oEmbed) are not `apiClient` calls: they live in
   `src/lib/<name>.server.ts`, start with `import 'server-only'`, read secrets from `process.env` there, and are
   called only by route handlers. Cache them with `createTtlCache` (`lib/ttl-cache.ts`). *Why:* `apiClient` is
   the browser client (relative URLs, loading store, sign-out on 401); credentials must never reach a bundle.
   A refusal (oEmbed 400/401/403/404) is never cached, and when most of the sheet is refused the catalog keeps
   the videos: YouTube is blocking the server.
9. **A route handler's "wrong input" answer is 403/400, never 401** (e.g. `grown-up/verify`): `apiClient`
   reads 401 on a non-`auth*` endpoint as an expired session.
10. **Loading UI** comes from the query (`isPending`, `isFetching`) or mutation (`isPending`). The global
   `useLoadingStore` count is for a top-level indicator only.

## Recipe: a resource

```ts
// lib/query-keys.ts
items: (params?: Record<string, unknown>) => (params ? (['items', params] as const) : (['items'] as const)),
item: (id: string) => ['items', id] as const,

// hooks/queries/useItems.ts
export const useItems = (params: ItemParams) =>
  useQuery({
    queryKey: QUERY_KEYS.items(params as Record<string, unknown>),
    queryFn: () => apiClient.get<ApiResponse<PaginatedResponse<ItemDto>>>(`items?${buildQueryString(params)}`, { target: 'api' }),
  });

// hooks/mutations/useCreateItem.ts
export const useCreateItem = () => {
  const queryClient = useQueryClient();
  return useMutation<ApiResponse<ItemDto>, ApiError, ItemCreateDto>({
    mutationFn: (body) => apiClient.post('items', body, { target: 'api' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.items() }),
  });
};
```

## Legacy and drift

None yet.

## Checklist before shipping

- [ ] No `fetch`/`axios` outside `api-client.ts` and `src/lib/*.server.ts`: `git diff -U0 -- src ':!src/lib/*.server.ts' | grep -E "^\+.*\bfetch\("` is empty
- [ ] Every new key is in `QUERY_KEYS`; every mutation invalidates what it changes
- [ ] Hooks are exported from their barrel; DTOs are in `models/`
- [ ] Error display reads `ApiError.message` (and `retryAfter` on 429)

## Related skills

[`authentication`](../authentication/SKILL.md), [`zustand`](../zustand/SKILL.md), [`coding-style`](../coding-style/SKILL.md)
