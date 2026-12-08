# Feature Specification: Kids video app from a Google Sheet allow-list

**Issue**: none · **Branch**: `main` · **Created**: 2026-12-08 · **Status**: Implemented

## Overview
Turns the blank starter into a YouTube-Kids-style video app for one child. The videos come only from a Google
Sheet: each tab is a category (except `GrownUpKey`), and each tab's column A holds YouTube links. The player
plays only videos on that list. It has play/pause, ±5 s and fullscreen, but no seek bar and no YouTube
recommendations. It autoplays and moves on to the next video by itself. A screen-time timer for the session sits in the top bar.
The `GrownUpKey` tab holds the passcode that opens a grown-ups panel.

## Source (verbatim)
> This project is a custom youtube clone for my kid; where I want to filter out the vides to be played based on
> the list that I put on the spreadsheet: `<GOOGLE_SHEETS_CLIENT_EMAIL, GOOGLE_SHEETS_PRIVATE_KEY,
> GOOGLE_SPREADSHEET_ID — values redacted>` so the category is based on the tab of the sheet execpt for the tab:
> GrownUpKey(which has the keypass); and the links can be found on column A on per Tab; so make the app to be an
> exact youtube kids clone the design/layout to have familar feels; so on this app it only shows the links based
> on the list and the suggestions, so make sure it will not play outside the list; and the behavior allow to
> have full screen, pause, play; but dont allow to move forward via the seek, but allow to forward backward 5
> seconds on the over button; prevent also to have recommended videos display; and make this auto play. ; add
> also a timer per session on the top on how much the kid has already spent watching on the app;

## User Scenarios & Acceptance
### Story 1 — Browse by category (Priority: P1)
1. **Given** the sheet has tabs `God Songs`, `Educational`, `Sports`, `Random`, `GrownUpKey`, **When** the child
   opens `/`, **Then** a category bar shows the four content tabs (never `GrownUpKey`) and a grid of large video
   cards for the selected category, each with thumbnail, title and channel.
2. **Given** a category is tapped, **When** the page updates, **Then** only that tab's column-A videos are shown
   and the URL keeps the choice (`/?c=<slug>`).

### Story 2 — Watch only allowed videos (Priority: P1)
1. **Given** a card is tapped, **When** `/watch?v=<id>` opens, **Then** the video autoplays, with custom controls
   for play/pause, back 5 s, forward 5 s and fullscreen, and no seek bar to drag.
2. **Given** a `v` id that is not on the sheet, **When** `/watch?v=<id>` opens, **Then** no player is created and
   a "not on your list" screen links back home.
3. **Given** the video ends, **When** the next one starts, **Then** it is the next video on the list (YouTube's
   end screen and recommendations never show), and the "Up next" side list holds only videos from the sheet.
4. **Given** the video is paused, **When** the child looks at the player, **Then** a cover with a big play button
   hides YouTube's pause overlay, and clicks never reach the YouTube iframe.

### Story 3 — Session timer (Priority: P1)
1. **Given** the app is open in a tab, **When** time passes with the page visible, **Then** the top bar shows the
   session's screen time (`m:ss`, then `h:mm:ss`), which keeps going across page changes and reloads in the
   same tab, pauses while the tab is hidden, and starts over in a new tab or browser session.

### Story 4 — Grown-ups panel (Priority: P2)
1. **Given** the lock button in the top bar, **When** a grown-up enters the passcode from `GrownUpKey!A1`,
   **Then** the panel opens with the session time, "Reset timer" and "Reload video list"; a wrong passcode
   shows an error and repeated wrong tries are rate-limited.

## Requirements
- **FR-001** `GET /api/catalog` reads the sheet with the service account (server-only env
  `GOOGLE_SHEETS_CLIENT_EMAIL`, `GOOGLE_SHEETS_PRIVATE_KEY`, `GOOGLE_SPREADSHEET_ID`). It returns one category per tab
  in sheet order, excluding `GrownUpKey`, each built from the column-A links of that tab.
- **FR-002** Column-A cells are parsed as YouTube links (`watch?v=`, `youtu.be/`, `shorts/`, `embed/`, `live/`,
  `m.`/`music.`/nocookie hosts; bare ids are not accepted so a header such as `Educational` can't pass as one); other cells (headers, notes) are skipped; duplicates within a tab
  dropped — derived.
- **FR-003** Titles and channel names come from YouTube oEmbed (no API key); videos whose oEmbed says
  unavailable/not embeddable (401/403/404) are dropped; a network failure keeps the video with a fallback
  title — derived.
- **FR-004** Sheet reads are cached in memory for 60 s and oEmbed results for 24 h so the sheet quota and
  YouTube are not hit per request — derived.
- **FR-005** Home `/` is a YouTube-Kids-style layout: top bar (logo, search, session timer, lock), a colourful
  category bar, a grid of large rounded cards; selected category in `?c=`; search filters titles across the list.
- **FR-006** `/watch?v=<id>` plays only ids present in the catalog; any other id shows a blocked screen and
  creates no player.
- **FR-007** Player built on the YouTube IFrame API (`youtube-nocookie.com`, `controls=0`, `rel=0`,
  `disablekb=1`, `fs=0`, `iv_load_policy=3`, `playsinline=1`) with a transparent layer that stops every click from
  reaching the iframe.
- **FR-008** Custom controls shown on hover/tap: play/pause, back 5 s, forward 5 s (clamped to the duration),
  fullscreen toggle (element fullscreen, CSS fallback when the browser has none); a progress bar that is
  display-only (no seeking).
- **FR-009** Autoplay on open; on end, the next catalog video (same category first, wrapping) loads in the same
  player without the YouTube end screen; while paused or ended a cover hides YouTube overlays.
- **FR-010** "Up next" list beside/below the player holds only catalog videos.
- **FR-011** Session screen-time timer in the top bar: counts seconds while the document is visible, kept in
  `sessionStorage` (survives reloads and navigation in the tab, resets in a new session).
- **FR-012** `POST /api/grown-up/verify` validates `{ key }` with the shared Zod schema, compares it with
  `GrownUpKey!A1` in constant time, answers 403 on a mismatch (not 401, which `apiClient` treats as an expired
  session) and 429 after 5 wrong tries per client in 5 minutes; the key never reaches the browser.
- **FR-013** Grown-ups dialog: passcode form (Zod + `FormPassword`); when unlocked, shows session time, "Reset
  timer", "Reload video list" (invalidates the catalog query).
- **FR-014** CSP allows the YouTube iframe API script, the nocookie iframe and `i.ytimg.com` thumbnails;
  `next.config.ts` allows `i.ytimg.com` images — derived.
- **FR-015** `.env.example` lists the three new server-only keys with placeholders; the default app name becomes
  `Khaleb Tube` — derived.
- **FR-016** The home e2e smoke spec is updated to the new home page, and a new spec covers category switching,
  the blocked id, the controls (no seek bar) and the timer with `/api/catalog` mocked in the browser — derived.
- **FR-018** Local dev and start run on port 3205 (`package.json`, Playwright, `config.ts` default,
  `.env.example`, docs) — added mid-run: "in local make this run on localhost:3205".
- **FR-019** `FormPassword` accepts `autoComplete="off"` so the passcode isn't saved or autofilled on the kid's
  device — derived.
- **FR-017** Skills updated where this adds a pattern: `api-client` (server-side third-party calls in
  `src/lib/*.server.ts`), `security` (YouTube CSP domains, server-only Google env keys) — derived.

## Edge Cases
- Sheet not configured / Google error → `/api/catalog` 503 with a generic message; home shows a friendly error
  with retry (e2e: mocked 503 is not covered; manual M line).
- A tab with no valid links → category still listed, empty-state message (e2e fixture includes an empty tab).
- Unknown `?c=` slug → falls back to the first category (e2e).
- `v` missing or not in the list → blocked screen (e2e).
- Forward 5 s near the end → clamped to the duration, never past it (code review).
- Browser blocks autoplay with sound → cover with big play button stays; one tap starts it (manual).
- iPhone Safari has no element fullscreen → CSS fixed-position fallback (manual).
- Passcode brute force → 429 after 5 wrong tries per IP in 5 min (code review; manual M line).

## Rules & skills check
Skills read: `coding-style`, `routing`, `api-client`, `security`, `ui-ux`, `zustand`, `forms`.
- Pages: `app/page.tsx` and `app/watch/page.tsx` stay Server Components with `metadata`, each rendering one
  `*Client` island inside `<Suspense>` (they read `useSearchParams`).
- Data: `useCatalog` query hook → `apiClient.get('catalog')` (target `app`), key `QUERY_KEYS.catalog()`;
  `useVerifyGrownUpKey` mutation (writes nothing cached, so no invalidation; "Reload" invalidates
  `QUERY_KEYS.catalog()`).
- Route handlers parse → validate (Zod `safeParse`) → call `src/lib` → respond; `runtime = 'nodejs'`.
- Server-side Google/YouTube calls live in `src/lib/*.server.ts` with `import 'server-only'`; they are not
  `apiClient` calls (that client is browser-side: relative URLs, loading store, sign-out on 401). The
  `api-client` skill gains this rule.
- State: timer in a Zustand store persisted to `sessionStorage` with `partialize`; catalog stays in TanStack Query.
- Forms: `grownUpKeySchema` in `models/schemas`, `FormPassword`, `handleSubmit(onSubmit, scrollToError)`.
- UI: new tokens (category colours, player chrome, brand red) added to `globals.css`; no hex in components.
- Security: env keys are server-only (no `NEXT_PUBLIC_`); CSP gains `frame-src`, `script-src`, `img-src`
  YouTube hosts only.
- Not touched: sign-in, dashboard, about (starter scaffolding stays as is).

## Out of Scope
Daily time limits or lock-out when time is up; playlists/channels in column A; YouTube Data API search; user
accounts; deploying; removing the starter sign-in/dashboard pages; making the site non-indexable.

## Success Criteria
SC-001 `pnpm run lint` · SC-002 `pnpm run typecheck` · SC-003 `pnpm run build` exit 0 · SC-004 every FR built
and verified · SC-005 `pnpm test:e2e` passes with the catalog mocked.

## Assumptions & Open Questions
- The passcode is in cell `GrownUpKey!A1`. The lock gates a grown-ups panel, as in YouTube Kids, not the whole app.
- "Timer per session" = screen time while the app tab is visible, per browser-tab session.
- "Suggestions" = the "Up next" list, built only from the sheet.
- The look is YouTube-Kids-like (layout, big rounded cards, colourful categories) under the app's own name and
  logo, not YouTube's trademarks.
- The tabs read during planning had no links yet in column A. The parser is written for the formats in FR-002.

### Run 2026-12-08
Mid-run request added FR-018 (port 3205). FR-002 narrowed: bare 11-char ids are not accepted (a tab header can be
11 letters). CLAUDE.md overview updated for the `(kids)` group and the sheet source.
Pages were built in a new `(kids)` route group (so the top bar and timer stay mounted across pages), not at
`src/app/page.tsx` / `src/app/watch/`; checklist paths T011/T012/T016 updated to the built files.

### Run 2026-12-08 (2) — child-friendly, YouTube-coloured restyle
> make the overall ui/ux to be more childfriendly and youtube feels and colors

Pre-run HEAD `6b930a6` (unchanged, nothing committed); pre-run status: the run-1 changes above, uncommitted.
Behaviour is unchanged; only the look changes.
- **FR-020** YouTube palette: brand red `#e60000` (fills with white text, 4.8:1), bright red `#ff0000` for the
  logo badge, progress bar and play badges (no text on it), YouTube ink `#0f0f0f` / secondary `#606060`, chip grey
  `#f2f2f2`, page `#f9f9f9`.
- **FR-021** Rounded kid fonts: Fredoka for headings, logo and labels; Nunito for body text (next/font, self-hosted).
- **FR-022** Bright category palette (red, orange, green, blue, purple, yellow) with an icon colour token per
  category for 3:1 contrast. Categories become YouTube-Kids-style round icon tiles with a label: the selected
  tile gets a ring and grows, and the others bounce on hover.
- **FR-023** Video cards: chunky white rounded cards, a red YouTube-style play badge on hover, and a coloured
  channel-initial avatar beside the title. Pulsing skeleton cards replace the spinner while the list loads.
- **FR-024** Top bar: YouTube-style search pill (grey button), sunny yellow screen-time pill, grey round lock
  chip, a logo with "Tube" in red; a soft confetti backdrop behind the kids pages.
- **FR-025** Player: when paused the centre button is a big red YouTube-style play badge; red pill buttons
  (Watch again, Try again, Unlock, Back to my videos) share one style.
- **FR-026** The home page shows the selected category as a visible heading (icon + name + video count).
- **FR-027** `ui-ux` skill documents the new tokens, fonts, unlayered PrimeReact rules and TV widths — derived.
- **FR-028** Responsive from phones (~375px) to TV displays: the kids container widens past `max-w-6xl` on large
  screens, the root font scales up from 1920px wide for 10-foot viewing, the grid goes to 5–6 columns, and every
  tile/card/control has a visible focus ring for remote/keyboard navigation (mid-run: "make it responsive and will
  show nicely also on TV displays").
- **FR-029** Search input no longer looks "pressed" (mid-run, with screenshot): as in `gwc-monitoring-nextjs`,
  PrimeReact controls get unlayered base rules in `globals.css` (padding, border, radius, 16px on touch screens
  so iOS doesn't zoom), and the search pill is styled by unlayered rules in `src/styles/kids.css`. Those win
  whatever order the PrimeReact and Tailwind layers load in.

### Run 2026-12-08 (3) — fullscreen on iPhone
> in mobile: [screenshot] when I click full screen the video was gone

iPhone WebKit (Safari, Brave) has `webkitRequestFullscreen` on elements but `fullscreenEnabled` is false. The
call pulls the frame out of the page without showing it fullscreen.
- **FR-030** Native fullscreen is used only when the document reports it as enabled, and only when the element
  really becomes the fullscreen element; otherwise the CSS fallback fills the screen (`100dvh`) and page
  scrolling is locked. On Android, native fullscreen also tries to lock landscape (best effort).

### Run 2026-12-08 (4) — no captions
> on the video can you disable the cc;

- **FR-031** Captions never show: the player is created with `cc_load_policy=0`, and YouTube's captions module
  (`captions`, plus the older `cc` name) is unloaded when the player is ready and each time a video starts
  playing. That second step covers viewers whose YouTube settings turn captions on.
