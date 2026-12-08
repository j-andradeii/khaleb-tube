# Checklist: Project bootstrap

**Spec**: [spec.md](spec.md) · **Run**: 2026-12-08 · **Pre-run HEAD**: none (new repository, no commits) · **Status**: Implemented

Pre-run `git status --short`: empty folder.

Format: `- [ ] ID [FR-00n] description — path · verified by <test path | check | manual — what to check>`

## Implementation
- [x] T001 [FR-001, FR-010] package, TS, Next, ESLint, PostCSS, Playwright, CI, env example, ignore — `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `globals.d.ts`, `playwright.config.ts`, `.github/workflows/ci.yml`, `.env.example`, `.gitignore` · verified by V001–V003
- [x] T002 [FR-002] core: config, constants, messages, form messages, storage, dates, utils, barrel — `src/core/*` · verified by V002
- [x] T003 [FR-002, FR-004] models: enums, API envelope, auth DTOs, sign-in schema, barrel — `src/models/**` · verified by V002
- [x] T004 [FR-002, FR-004] stores: loading, user (persisted), barrel — `src/stores/*` · verified by V002
- [x] T005 [FR-003, FR-004] API client and auth service — `src/services/*` · verified by V002, reading (401 retry flag, 204 parse, timeout)
- [x] T006 [FR-002] query client and key factory — `src/lib/*` · verified by V002
- [x] T007 [FR-004] hooks: `useAuth`, `useSelf`, `useSignIn`, barrels — `src/hooks/**` · verified by V002
- [x] T008 [FR-004] `AuthGuard`, `RoleGuard` — `src/guards/*` · verified by `e2e/home.spec.ts` (dashboard redirect)
- [x] T009 [FR-005] form wrappers, formatter map, scroll-to-error — `src/components/forms/*` · verified by `e2e/home.spec.ts` (validation errors), V006
- [x] T010 [FR-002] `AppShell`, `QueryProvider`, `Spinner` — `src/components/{layout,providers,ui}/*` · verified by V002, V003
- [x] T011 [FR-007] root layout, tokens + layer order, home, not-found, robots, sitemap, manifest — `src/app/{layout,page,not-found}.tsx`, `src/app/globals.css`, `src/app/{robots,sitemap,manifest}.ts` · verified by V003, V006
- [x] T012 [FR-007] route groups and pages: about, signin, dashboard, health — `src/app/(public)/**`, `src/app/(auth)/**`, `src/app/(protected)/**`, `src/app/api/health/route.ts` · verified by V003 route list, `e2e/home.spec.ts`
- [x] T013 [FR-006] proxy: redirects, cookie check, CSP + headers — `src/proxy.ts` · verified by `curl -sI /` (CSP, X-Frame-Options), `curl /dashboard` → 307 `/signin?returnUrl=%2Fdashboard`
- [x] T014 [FR-002] site metadata, public CSS — `src/data/site-metadata.ts`, `src/styles/public.css` · verified by V003
- [x] T015 [FR-010] smoke specs — `e2e/home.spec.ts` · verified by `pnpm test:e2e` 8/8 (chromium + Mobile Chrome)
- [x] T016 [FR-008] workflow + overview — `CLAUDE.md`, `README.md` · verified by reading, V005
- [x] T017 [FR-008] skills index + 8 skills — `docs/skills/**` · verified by V005
- [x] T018 [FR-008] specs index, templates, this spec — `docs/specs/**` · verified by reading

## Verification
- [x] V001 `pnpm run lint` exits 0
- [x] V002 `pnpm run typecheck` exits 0
- [x] V003 `pnpm run build` exits 0
- [x] V004 the "Checklist before shipping" of every skill, run against the tree
- [x] V005 `docs/skills/` and `CLAUDE.md` still true
- [x] V006 UI: screenshots at desktop and ~540px

## Manual checks
- [ ] M001 [FR-004] Sign in against a real API: valid credentials land on `/dashboard`; wrong ones show the API message; a 429 shows the wait
- [ ] M002 [FR-003] Session expiry: with an expired access cookie, the first call refreshes and retries; with an expired refresh cookie, the app returns to `/signin`
- [ ] M003 [FR-006] Proxy cookie redirect works on the deployed domain (API cookie shares the app's domain), or `PROTECTED_ROUTES` is emptied

## Gap list
None.

## Evidence (after the last edit, 2026-12-08)
- V001 lint exit 0, no warnings · V002 tsc exit 0 · V003 build exit 0; routes: `/` `/about` `/signin` `/dashboard` `/_not-found` (static), `/api/health` (dynamic), proxy present.
- `pnpm test:e2e`: 8 passed (4 specs × chromium, Mobile Chrome).
- V004: no `any` / `@ts-ignore` / `console.log`; `fetch(` only in `src/services/api-client.ts`; no hex or palette colours outside `globals.css` / `manifest.ts`; every `src` file opens with a header comment; barrels cover every exported unit.
- V005: all 21 `src/` paths named in `CLAUDE.md` and `docs/skills/` exist.
- V006: `/` and `/signin` (after an empty submit) at 1280 and 540 px. The first pass showed unstyled PrimeReact controls (its theme is in `@layer primereact`, which Tailwind's preflight overrode). Fixed with a layer-order statement in `globals.css`, imported first in `layout.tsx`, and recorded in `ui-ux`. `FormPassword` gained `invalid` so its border turns red.
- `AGENTS.md` was written by `next dev` (Next.js agent rules) when Playwright started the dev server. Kept, because Next re-creates it.
