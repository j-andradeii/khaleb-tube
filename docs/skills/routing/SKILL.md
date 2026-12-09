---
name: routing
description: |
  Routing (Next.js 16 App Router): route groups (public), (auth), (protected) and their layouts, page.tsx
  (Server, metadata) + <Name>Client.tsx, dynamic routes, sitemap.ts / robots.ts, ROUTES, proxy.ts redirects and
  matcher, and route handlers in src/app/api.

  Use when: adding, moving or removing a page, layout or route handler; adding a dynamic route; changing
  metadata, canonical URLs, sitemap or robots; adding a ROUTES entry, redirect or nav link.

  Keywords: app router, route group, layout.tsx, page.tsx, Client.tsx, generateStaticParams, generateMetadata,
  notFound, params Promise, Metadata, canonical, sitemap, robots, ROUTES, proxy, matcher, route.ts, NextResponse
---

# Routing

```
src/app/
  layout.tsx                 font · PrimeReact theme · globals.css · QueryProvider · root metadata
  not-found.tsx
  (kids)/layout.tsx          TopBar (logo, search, session timer, "Parental" link to /signin)
    page.tsx                 home "/" (page + HomeClient in Suspense: ?c= category, ?q= search)
    watch/page.tsx           "/watch?v=<id>" (page + WatchClient in Suspense; one player across videos)
  (public)/layout.tsx        styles/public.css                         → about
  (auth)/layout.tsx          robots noindex                            → signin (page + SignInClient in Suspense)
  (protected)/layout.tsx     robots noindex
    parental/layout.tsx     'use client' · <AuthGuard><AppShell>      parent portal (kids look)
      page.tsx               "/parental" My videos (page + ParentalClient in Suspense: ?c=)
      add/page.tsx           "/parental/add" Add videos (page + AddVideosClient in Suspense: ?c=)
  api/health/route.ts        GET liveness
  api/catalog/route.ts       GET the sheet-backed video list
  api/grown-up/verify/route.ts  POST passcode check (403 wrong, 429 rate-limited)
  api/auth/{signin,self,refresh,signout}/route.ts  parent session (sheet B1/B2)
  api/parent/youtube/search/route.ts  GET YouTube search / pasted-link lookup (parent only)
  api/parent/videos/route.ts  POST add · DELETE remove a video in a category tab (parent only, same origin)
  sitemap.ts robots.ts manifest.ts
src/proxy.ts                 ROUTE_REDIRECTS → cookie redirects → security headers (not /api, not static)
```

## The rules

1. **Pick the group by audience.** The child's pages → `(kids)`; public → `(public)`; sign-in style → `(auth)`; signed-in →
   `(protected)/<area>/`. *Why:* the group's layout brings CSS, `noindex` or the guard.
2. **`page.tsx` is a Server Component** that exports `metadata` (or `generateMetadata`) and either composes
   server sections or renders one default-exported `<Name>Client />` from the same folder.
3. **A client island that calls `useSearchParams` is wrapped in `<Suspense>`** in its `page.tsx`, or the build
   fails static prerendering.
4. **Public page metadata is complete:** `title`, `description`, `alternates.canonical` from
   `siteMetadata.siteUrl`, `openGraph`, `twitter` (see `app/(public)/about/page.tsx`).
5. **Dynamic routes:** `params` is a `Promise` — `const { slug } = await params`; export
   `generateStaticParams()` for static data, `generateMetadata` with a fallback, and `notFound()` on a miss.
6. **A new indexable page gets a `sitemap.ts` entry** with a real content date. Non-indexable areas go in
   `robots.ts` `DISALLOW`.
7. **Paths in code come from `ROUTES`** (`core/constants.ts`). A new signed-in area is added to
   `PROTECTED_ROUTES` in `proxy.ts` and to `robots.ts`.
8. **Navigation:** `<Link>` for links, `router.push/replace` after actions, `window.location.href` only for
   sign-out / session expiry (full reset).
9. **Route handlers** (`src/app/api/<area>/<name>/route.ts`) export `GET`/`POST`, validate input with the shared
   Zod schema, return `NextResponse.json`, and keep logic in `src/lib`. Set `export const runtime = 'nodejs'`
   for Node-only libraries. The proxy matcher excludes `/api`.
10. **Edge redirects** go in `ROUTE_REDIRECTS` in `proxy.ts` (today: `/dashboard` → `/parental`, `/dashboard/add` → `/parental/add`).

## Legacy and drift

None yet.

## Checklist before shipping

- [ ] Page is in the right group; `page.tsx` is a Server Component with metadata
- [ ] `useSearchParams` islands are inside `<Suspense>`
- [ ] New paths are in `ROUTES`; new signed-in areas in `PROTECTED_ROUTES` and `robots.ts`
- [ ] Indexable pages are in `sitemap.ts`
- [ ] Route handlers validate with the shared schema and keep logic in `src/lib`
- [ ] `pnpm run build` lists the route as expected (○ static / ƒ dynamic)

## Related skills

[`coding-style`](../coding-style/SKILL.md), [`authentication`](../authentication/SKILL.md), [`security`](../security/SKILL.md)
