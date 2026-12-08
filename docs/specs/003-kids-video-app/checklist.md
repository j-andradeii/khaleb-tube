# Checklist: Kids video app from a Google Sheet allow-list

**Spec**: [spec.md](spec.md) · **Run**: 2026-12-08 · **Pre-run HEAD**: `6b930a60087b07360a3b7f5b5453d232c79bcc91` · **Status**: Implemented

Pre-run `git status --short`: clean

Format: `- [ ] ID [FR-00n] description — path · verified by <test path | check | manual — what to check>`

## Implementation
- [x] T001 [FR-001,FR-004,FR-012] Google Sheets reader (service account, tab list, column A, key cell, 60 s cache) — `src/lib/google-sheets.server.ts`, `src/lib/ttl-cache.ts` · verified by typecheck + code review
- [x] T002 [FR-002] YouTube link parser + thumbnail URL — `src/lib/youtube.ts` · verified by e2e fixture + code review
- [x] T003 [FR-003,FR-004] oEmbed lookup with 24 h cache — `src/lib/youtube-oembed.server.ts` · verified by code review
- [x] T004 [FR-001] Catalog builder (tabs → categories, slugs) — `src/lib/catalog.server.ts` · verified by code review
- [x] T005 [FR-001] `GET /api/catalog` — `src/app/api/catalog/route.ts` · verified by build route list
- [x] T006 [FR-012] `POST /api/grown-up/verify` + rate limit — `src/app/api/grown-up/verify/route.ts`, `src/lib/rate-limit.server.ts`, `src/lib/grown-up.server.ts` · verified by build + code review
- [x] T007 [FR-001,FR-012] DTOs and schema — `src/models/catalog.types.ts`, `src/models/schemas/grown-up.schema.ts`, `src/models/index.ts` · verified by typecheck
- [x] T008 [FR-005,FR-006,FR-013] Query/mutation hooks and keys — `src/hooks/queries/useCatalog.ts`, `src/hooks/mutations/useVerifyGrownUpKey.ts`, barrels, `src/lib/query-keys.ts` · verified by typecheck
- [x] T009 [FR-011] Session timer store + ticking hook — `src/stores/session-timer.store.ts`, `src/hooks/useSessionTimer.ts` · verified by e2e timer test
- [x] T010 [FR-005,FR-011,FR-013] Kids shell: top bar, search, timer, lock, grown-ups dialog — `src/components/kids/*` · verified by e2e + screenshots
- [x] T011 [FR-005] Home page + client island (category bar, video grid) — `src/app/(kids)/layout.tsx`, `src/app/(kids)/page.tsx`, `src/app/(kids)/HomeClient.tsx` (old `src/app/page.tsx` deleted) · verified by e2e + screenshots
- [x] T012 [FR-006,FR-007,FR-008,FR-009,FR-010] Watch page, player, controls, up next — `src/app/(kids)/watch/*`, `src/components/player/*`, `src/hooks/useYouTubePlayer.ts`, `useFullscreen.ts`, `useAutoHide.ts`, `src/lib/youtube-iframe-api.ts`, `src/lib/catalog.ts`, `src/lib/kids-links.ts`, `src/models/youtube-player.types.ts` · verified by e2e + screenshots
- [x] T013 [FR-005,FR-014,FR-015] Tokens, constants, messages, config, metadata — `src/app/globals.css`, `src/core/*`, `src/data/site-metadata.ts`, `src/data/category-style.ts`, `src/app/manifest.ts` · verified by lint/typecheck
- [x] T014 [FR-014] CSP + image hosts — `src/proxy.ts`, `next.config.ts` · verified by `curl -sI` CSP header
- [x] T015 [FR-015] Env keys — `.env.example` · verified by diff
- [x] T016 [FR-016] E2E specs — `e2e/home.spec.ts`, `e2e/kids.spec.ts`, `e2e/fixtures/kids.ts` · verified by `pnpm test:e2e`
- [x] T017 [FR-017] Skills — `docs/skills/api-client/SKILL.md`, `docs/skills/security/SKILL.md`, `docs/skills/routing/SKILL.md` · verified by review
- [x] T019 [FR-019] Passcode autocomplete off — `src/components/forms/FormPassword.tsx` · verified by typecheck
- [x] T020 [FR-018] Port 3205 — `package.json`, `playwright.config.ts`, `src/core/config.ts`, `.env.example`, `README.md`, `CLAUDE.md`, `docs/skills/ui-ux/SKILL.md`, `docs/skills/security/SKILL.md` · verified by e2e on 3205 + `curl -sI http://localhost:3205/`
- [x] T021 [FR-017] Project overview — `CLAUDE.md`, `docs/skills/zustand/SKILL.md` · verified by review
- [x] T018 [FR-001] Dependency — `package.json`, `pnpm-lock.yaml` (`google-auth-library`) · verified by build

### Run 2026-12-08 (2) — restyle
- [x] T022 [FR-020,FR-022] Tokens + backdrop CSS — `src/app/globals.css`, `src/styles/kids.css`, `src/app/manifest.ts` · verified by lint + screenshots
- [x] T023 [FR-021] Fonts — `src/app/layout.tsx`, `src/app/(kids)/layout.tsx` · verified by build + screenshots
- [x] T024 [FR-022] Category palette + tiles — `src/data/category-style.ts`, `src/components/kids/CategoryBar.tsx` · verified by e2e + screenshots
- [x] T025 [FR-023] Cards, avatar, skeleton — `src/components/kids/VideoCard.tsx`, `ChannelAvatar.tsx`, `VideoGrid.tsx`, `VideoGridSkeleton.tsx`, `UpNextList.tsx` · verified by e2e + screenshots
- [x] T026 [FR-024] Top bar pieces — `src/components/kids/TopBar.tsx`, `BrandLogo.tsx`, `SearchBox.tsx`, `SessionTimer.tsx`, `GrownUpButton.tsx` · verified by e2e + screenshots
- [x] T027 [FR-025] Shared kid button style, player buttons, status screens — `src/components/kids/kids-styles.ts`, `StatusMessage.tsx`, `CatalogError.tsx`, `GrownUpUnlockForm.tsx`, `GrownUpPanel.tsx`, `src/components/player/*`, `src/app/(kids)/watch/WatchClient.tsx` · verified by e2e + screenshots
- [x] T028 [FR-026] Category heading — `src/app/(kids)/HomeClient.tsx`, `src/components/kids/CategoryHeading.tsx` · verified by e2e + screenshots
- [x] T030 [FR-028] TV/responsive container, grid and focus rings — `src/styles/kids.css`, `src/app/(kids)/layout.tsx`, `src/components/kids/TopBar.tsx`, `kids-styles.ts`, `CategoryBar.tsx`, `src/app/(kids)/watch/WatchClient.tsx` · verified by screenshots at 375, 540, 1366, 1920
- [x] T031 [FR-029] Unlayered PrimeReact base + search pill — `src/app/globals.css`, `src/styles/kids.css`, `src/components/kids/SearchBox.tsx` · verified by screenshot + computed-style check
- [x] T029 [FR-027] Skill — `docs/skills/ui-ux/SKILL.md` · verified by review

### Run 2026-12-08 (3) — fullscreen on iPhone
- [x] T032 [FR-030] Fullscreen capability check, fallback size, scroll lock, landscape lock — `src/hooks/useFullscreen.ts`, `src/components/player/KidsPlayer.tsx` · verified by e2e `fullscreen falls back…` + M007
- [x] T033 [FR-030] E2E for the fallback — `e2e/kids.spec.ts` · verified by `pnpm test:e2e`

### Run 2026-12-08 (4) — no captions
Pre-run HEAD `0746e4e4f93afaa061ba9879bff3d835075bef4a`, clean. Verified after the last edit: lint 0, typecheck 0, build 0, e2e 42/42; no UI layout change (V006 unchanged).
- [x] T034 [FR-031] `cc_load_policy=0` + unload the captions module — `src/hooks/useYouTubePlayer.ts`, `src/models/youtube-player.types.ts` · verified by e2e (fake player records `unload:captions`)
- [x] T035 [FR-031] E2E — `e2e/kids.spec.ts`, `e2e/fixtures/kids.ts` · verified by `pnpm test:e2e`

## Verification
- [x] V001 `pnpm run lint` exits 0 — exit 0, no warnings, after the last edit (re-run after run 2)
- [x] V002 `pnpm run typecheck` exits 0 — exit 0
- [x] V003 `pnpm run build` exits 0 (re-run after run 2) — `/api/catalog` and `/api/grown-up/verify` ƒ, `/` and `/watch` ○
- [x] V004 the "Checklist before shipping" of every skill read, run against the diff — no `any`/`@ts-ignore`/`console.log`, no hex/palette colours in `src`, no `fetch` outside `api-client.ts` and `*.server.ts`, every new `src` file has a header, no `NEXT_PUBLIC_GOOGLE*`, no real key or service-account email in the repo; CSP header on `http://localhost:3205/` lists the YouTube hosts
- [x] V005 `docs/skills/` and `CLAUDE.md` still true — api-client, security, routing, zustand, ui-ux skills and CLAUDE.md updated for the new patterns and port
- [x] V006 UI: screenshots at desktop (1366) and 540px of home, watch, blocked and the grown-ups dialog, taken on port 3205 after the last code edit. Run 2: re-taken at 375, 540, 1366 and 1920px after the last code edit; the search field's computed style is 48px tall (54px on TV), pill radius, 2px border, 14–22px left padding, grey button, 16px text
- [x] V007 `pnpm test:e2e` passes (Run 3: 42/42 after the last edit, including the iPhone fullscreen fallback on chromium + Mobile Chrome) (catalog mocked, Google keys blanked on the dev server) — 26/26 on chromium + Mobile Chrome, port 3205. Run 2: 26/26 again after the last edit, against the owner's own dev server on 3205; catalog and passcode check mocked in the browser, so no API route was called

## Manual checks
- [ ] M001 [FR-001,FR-003] With real `.env`: `pnpm dev`, open `http://localhost:3205` — the four tabs appear as categories and each shows its column-A videos with titles
- [ ] M002 [FR-007,FR-009] Real video: autoplays, clicking the video never opens YouTube, at the end the next listed video starts with no YouTube end screen
- [ ] M003 [FR-008] Fullscreen on desktop, iPad and phone; ±5 s works; nothing lets you drag ahead
- [ ] M004 [FR-012,FR-013] Lock button: right passcode opens the panel; 6 wrong tries in a row give "too many tries"
- [ ] M006 [FR-028] On the TV (browser or cast): text and cards read from the sofa; arrow keys / remote move a visible focus ring across tiles and cards
- [ ] M007 [FR-030] iPhone (Safari/Brave): Full screen fills the screen with the video and controls; the exit button returns to the page
- [ ] M008 [FR-031] With captions switched on in your YouTube settings, a video in the app shows no captions
- [ ] M005 [FR-001] Sheet unreachable (e.g. wrong spreadsheet id) → home shows the friendly error with "Try again"

## Gap list
None. M001–M005 need the real sheet and devices and stay with the owner.
