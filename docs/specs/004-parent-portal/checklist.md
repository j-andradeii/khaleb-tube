# Checklist: Parent portal to manage the video list

**Spec**: [spec.md](spec.md) · **Run**: 2026-12-08 · **Pre-run HEAD**: `9ad619fac27822b64d83566dff0533451031e858` · **Status**: Implemented

Pre-run `git status --short`: clean

Format: `- [ ] ID [FR-00n] description — path · verified by <test path | check | manual — what to check>`

## Implementation
- [x] T001 [FR-009,FR-008] Sheets read/write helpers (tabs with ids, raw column, append, delete rows, range) — `src/lib/google-sheets.server.ts` · verified by typecheck + code review
- [x] T002 [FR-001,FR-005] Session cookie sign/verify + parent user — `src/lib/parent-session.server.ts` · verified by typecheck + code review
- [x] T003 [FR-001,FR-003] Parent credentials + login check + limiter — `src/lib/grown-up.server.ts`, `src/lib/catalog.server.ts`, `src/lib/request.server.ts` · verified by code review
- [x] T004 [FR-001,FR-002] Auth route handlers — `src/app/api/auth/{signin,self,refresh,signout}/route.ts` · verified by build route list
- [x] T005 [FR-004] Auth service + refresh target — `src/services/auth.service.ts`, `src/services/api-client.ts` · verified by e2e sign-in
- [x] T006 [FR-007] YouTube search + lookup — `src/lib/youtube-search.server.ts`, `src/app/api/parent/youtube/search/route.ts` · verified by e2e (mocked) + code review
- [x] T007 [FR-006,FR-008] Library add/remove + guard — `src/lib/parent-library.server.ts`, `src/lib/parent-guard.server.ts`, `src/app/api/parent/videos/route.ts` · verified by build + code review
- [x] T008 [FR-007,FR-008,FR-013] Schemas + DTOs — `src/models/schemas/parent.schema.ts`, `src/models/schemas/auth.schema.ts`, `src/models/catalog.types.ts`, `src/models/index.ts` · verified by typecheck
- [x] T009 [FR-011,FR-012] Hooks + keys — `src/hooks/queries/useYouTubeSearch.ts`, `src/hooks/mutations/useAddVideo.ts`, `useRemoveVideo.ts`, barrels, `src/lib/query-keys.ts` · verified by typecheck + e2e
- [x] T010 [FR-010] Portal shell — `src/components/layout/AppShell.tsx`, `src/app/(protected)/parental/layout.tsx` · verified by e2e + screenshots
- [x] T011 [FR-011] My videos page — `src/app/(protected)/parental/page.tsx`, `ParentalClient.tsx`, `src/components/parent/*` · verified by e2e + screenshots
- [x] T012 [FR-012] Add videos page — `src/app/(protected)/parental/add/page.tsx`, `AddVideosClient.tsx` · verified by e2e + screenshots
- [x] T013 [FR-013] Sign-in page restyle — `src/app/(auth)/signin/SignInClient.tsx` · verified by e2e + screenshots
- [x] T014 [FR-014,FR-015] Kids panel link, `SearchPill`, `CategoryBar` `hrefFor` — `src/components/kids/*` · verified by e2e
- [x] T015 [FR-001..FR-014] Constants, messages — `src/core/constants.ts`, `src/core/messages.ts` · verified by lint/typecheck
- [x] T016 [FR-016] E2E — `e2e/parent.spec.ts`, `e2e/fixtures/kids.ts` · verified by `pnpm test:e2e`
- [x] T018 [FR-018] Unmasked sign-in errors + mismatch log — `src/services/auth.service.ts`, `src/lib/grown-up.server.ts`, `src/app/api/auth/signin/route.ts` · verified by e2e wrong-password test + code review
- [x] T019 [FR-010] Phone header: sign-out icon-only — `src/components/layout/AppShell.tsx` · verified by screenshot 375
- [x] T020 [FR-019] Sign-in returns the profile; dev error detail — `src/app/api/auth/signin/route.ts`, `src/services/auth.service.ts`, `src/models/auth.types.ts`, `src/lib/parent-guard.server.ts`, `e2e/parent.spec.ts` · verified by e2e sign-in (localStorage holds the profile)
- [x] T021 [FR-020] Phone layout: bottom tabs, compact rows/results, scrolling picker, toast offset — `src/components/layout/PortalNav.tsx`, `AppShell.tsx`, `index.ts`, `src/components/parent/{ManagedVideoRow,SearchResultCard,CategoryPicker}.tsx`, `ParentalClient.tsx`, `AddVideosClient.tsx` · verified by screenshots 375/480/540 + e2e on Mobile Chrome
- [x] T022 [FR-021] Route rename + edge redirects — `src/app/(protected)/parental/*`, `src/core/constants.ts`, `src/proxy.ts`, `src/app/robots.ts`, `src/guards/AuthGuard.tsx`, `src/app/(auth)/signin/SignInClient.tsx`, `src/components/layout/PortalNav.tsx`, `src/components/kids/GrownUpPanel.tsx`, `src/lib/kids-links.ts`, `e2e/home.spec.ts`, `README.md` · verified by e2e redirect tests
- [x] T017 [FR-017] Docs — `.env.example`, `docs/skills/{authentication,api-client,security,routing}/SKILL.md`, `CLAUDE.md`, `docs/specs/README.md` · verified by review

## Verification
- [x] V001 `pnpm run lint` exits 0 — after the last edit
- [x] V002 `pnpm run typecheck` exits 0 — after a build regenerated the route types for `/parental`
- [x] V003 `pnpm run build` exits 0 — `/api/auth/{signin,self,refresh,signout}`, `/api/parent/videos`, `/api/parent/youtube/search` ƒ; `/parental`, `/parental/add`, `/signin` ○
- [x] V004 the "Checklist before shipping" of every skill read, run against the diff — no `any`/`@ts-ignore`/`console.log`; no hex/palette colours in `src`; `fetch` only in `api-client.ts` and `*.server.ts`; headers on every new file; no token read or stored in JS (e2e asserts localStorage holds the profile, not the cookie); every `/api/parent/*` handler calls `requireParent` (writes with `{ write: true }`); route handlers `safeParse`; no real email, password or key in the repo (the only grep hit is the `.env.example` placeholder); `/parental` in `PROTECTED_ROUTES` and `robots.ts`; CSP header unchanged and served; `/dashboard/add?c=x` → `Location: /parental/add?c=x`
- [x] V005 `docs/skills/` and `CLAUDE.md` still true — authentication, api-client, security, routing skills, CLAUDE.md, README and `.env.example` updated
- [x] V006 UI: screenshots at 375, 480, 540, 1366 and 1920px of `/parental`, `/parental/add` (with results) and `/signin`, taken after the last UI edit
- [x] V007 `pnpm test:e2e` passes (all routes mocked in the browser) — 42/42 on chromium + Mobile Chrome

## Manual checks
- [ ] M001 [FR-009] Share the sheet with the service-account email as **Editor**
- [ ] M002 [FR-001,FR-003] Put an email in `GrownUpKey!B1` and a password in `B2`; sign in at `/signin` (lands on `/parental`); a wrong password shows the error; 6 wrong tries give the wait
- [ ] M003 [FR-008,FR-011] Remove a video in the portal → its row is gone from the tab and from the kids app
- [ ] M004 [FR-007] Add `YOUTUBE_API_KEY` to `.env`, restart, search a phrase → results; without the key, pasting a link still works
- [ ] M005 [FR-008,FR-012] Add a result to a category → a new row with the link appears in that tab, and the kids app shows it
- [ ] M007 [FR-018] Sign in again with the B1/B2 details: if it still fails, the box now shows the real error and the dev-server terminal prints `[api/auth/…]` lines; share both
- [ ] M006 [FR-001] Change the password in B2 → the open portal goes back to sign-in on its next action

## Gap list
None. M001–M007 need the real sheet, the owner's sign-in and a YouTube key, so they stay with the owner.
