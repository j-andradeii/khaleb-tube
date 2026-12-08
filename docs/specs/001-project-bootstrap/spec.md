# Feature Specification: Project bootstrap

**Issue**: none · **Branch**: `main` · **Created**: 2026-12-08 · **Status**: Implemented

## Overview
A blank Next.js App Router starter that keeps the folder structure, conventions and AI spec-driven workflow of
an existing production app (`gwc-monitoring-nextjs`) with none of its domain code, branding or secrets. It
ships the infrastructure every feature needs (API client, auth flow, guards, forms, stores, security headers)
plus one example page per route group, the project skills and the spec workflow.

## Source (verbatim)
> I want you to check that project; and create me a nextjs boilerplate blank app but adhering to that
> structure; also include the ai-sdd spec;

## User Scenarios & Acceptance
### Story 1 — Start a new app from the boilerplate (Priority: P1)
1. **Given** a fresh clone, **When** the developer runs `pnpm install && pnpm dev`, **Then** `/`, `/about` and
   `/signin` render on port 3100, and `/dashboard` without a session redirects to `/signin?returnUrl=%2Fdashboard`.
### Story 2 — Build features with the AI-SDD workflow (Priority: P1)
1. **Given** a task, **When** Claude Code opens the repo, **Then** `CLAUDE.md` loads the skills index and
   requires a `docs/specs/NNN-<slug>/` spec + checklist from the templates before the first edit.

## Requirements
- **FR-001** Same stack as the source: Next.js 16, React 19, TypeScript strict, Tailwind v4, PrimeReact,
  TanStack Query 5, Zustand 5, React Hook Form 7 + Zod 4, Playwright, pnpm, dev/start on port 3100.
- **FR-002** Same `src/` layout: `app/` route groups `(public)`, `(auth)`, `(protected)` + `api/`;
  `components/{forms,layout,providers,ui}`; `core`, `data`, `guards`, `hooks/{queries,mutations}`, `lib`,
  `models/{enums,schemas}`, `services`, `stores`, `styles`; barrels per folder.
- **FR-003** `apiClient` with `target: 'app' | 'api'`, cookies, `ApiError`, 429 `retryAfter`, one
  refresh-and-retry on 401, request timeout and the loading-store count.
- **FR-004** Auth flow: `auth.service.ts` (`signIn`, `getSelf`, `signOut`, `hasRole`), persisted
  `useUserStore`, `AuthGuard`/`RoleGuard`, `useAuth`, `useSignIn`, sign-in page with safe `returnUrl`.
- **FR-005** Forms: `FormInput` (with a `format` map instead of per-format booleans), `FormPassword`,
  `FormError`, `useScrollToFirstError`, `signInSchema`.
- **FR-006** `src/proxy.ts` (Next 16 name for `middleware.ts`): edge redirects, cookie redirects, CSP and
  security headers — derived (Next 16 deprecates `middleware.ts`).
- **FR-007** Example pages: `/` , `/about`, `/signin`, `/dashboard`, `not-found`, `/api/health`, `sitemap.ts`,
  `robots.ts`, `manifest.ts`.
- **FR-008** AI-SDD: `CLAUDE.md` workflow, `docs/skills/` (index + coding-style, routing, api-client,
  authentication, forms, zustand, security, ui-ux), `docs/specs/` (index + templates + this spec).
- **FR-009** No domain code, branding, real URLs, IDs or secrets from the source app; `.env.example` only —
  derived.
- **FR-010** Tooling: ESLint flat config, Playwright smoke specs, CI workflow (lint, typecheck, build) —
  derived.

## Edge Cases
- `useSearchParams` in the sign-in island would break static prerender → wrapped in `<Suspense>`; covered by V003.
- Open redirect through `returnUrl=//evil.com` → `safeReturnUrl` accepts `/`-prefixed, non-`//` paths only;
  checked by reading `SignInClient.tsx`.
- Repeated 401 after refresh → `_retried` flag stops the loop; checked by reading `api-client.ts`.
- Empty 204 body → `parseJson` returns `undefined` instead of throwing; checked by reading.

## Rules & skills check
Skills written by this change (all of them). Rules kept: pages are Server Components with metadata and one
client island; `(protected)` area layout wraps `AuthGuard`; external calls via `apiClient` `target: 'api'`;
`QUERY_KEYS` factory; Zod schema + `Form*` wrappers + `scrollToError`; store holds only the profile and request
count; colours from `globals.css` tokens; no `NEXT_PUBLIC_*` secret defaults. Drift from the source not copied:
encrypted `X-ACCESS` headers and their hard-coded key defaults, unused legacy services, DTOs declared in stores,
`FormInput` boolean-per-format props, misspelled internals, `console.log` of submissions.

## Out of Scope
Domain features, a design system beyond base tokens, dark mode, i18n, unit tests, deployment workflow,
request-signing/encryption headers.

## Success Criteria
SC-001 `pnpm run lint` · SC-002 `pnpm run typecheck` · SC-003 `pnpm run build` exit 0 · SC-004 every FR built
and verified · SC-005 `pnpm test:e2e` passes (navigation only).

## Assumptions & Open Questions
- The external API exposes `POST auth`, `POST auth/refresh`, `POST auth/logout`, `GET self` with an
  `ApiResponse<T>` envelope; rename in `auth.service.ts` / `auth.types.ts` if not.
- The proxy cookie check only works when the API sets its cookie for a domain the app shares; otherwise empty
  `PROTECTED_ROUTES` and rely on `AuthGuard` (noted in `proxy.ts`).
