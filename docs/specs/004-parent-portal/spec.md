# Feature Specification: Parent portal to manage the video list

**Issue**: none · **Branch**: `main` · **Created**: 2026-12-08 · **Status**: Implemented

## Overview
Adds a signed-in parent portal in `(protected)`. A parent signs in with the email in `GrownUpKey!B1` and the
password in `GrownUpKey!B2`. They can then browse the list by category, preview, add and remove videos, and
search YouTube (or paste a link) to add a video to a chosen category. Every change is written to the Google
Sheet, so the kids app picks it up straight away. The portal uses the kids look.

## Source (verbatim)
> '/Users/…/khaleb-tube/src/app/(protected)' in I want to have a simple portal where the parent has a portal to
> add songs or remove songs from the spreadsheet; so allow to have a basic simple login; so check on the
> GrownUpKey tab on the sparedsheet; where on B1 is the email and B2 is the password; so have to login first; so
> save to zustand(local storage); then be consistent on the kids ui/ux; so have a way for the parent to search
> for any videos from youtube and add it to the list and make it choose to which category it will be saved; then
> have a way also to video the videos per category and have the ability to view/add/remove

## User Scenarios & Acceptance
### Story 1 — Sign in (P1)
1. **Given** `/dashboard` without a session, **When** opened, **Then** it redirects to `/signin?returnUrl=…`.
2. **Given** the sign-in form, **When** the B1 email and B2 password are entered, **Then** the parent lands on
   `/dashboard`, and the profile is kept in `useUserStore` (localStorage) across reloads.
3. **Given** a wrong password, **When** submitted, **Then** "Invalid email or password." shows; 5 wrong tries in
   5 minutes give a 429 wait.

### Story 2 — View and remove per category (P1)
1. **Given** the portal, **When** a category tile is chosen, **Then** that tab's videos are listed with preview
   and remove actions, and the category's count shows.
2. **Given** "Remove" is confirmed, **When** it completes, **Then** the row is deleted from that tab in the sheet
   and the video disappears from the portal and the kids app.

### Story 3 — Search YouTube and add (P1)
1. **Given** `/dashboard/add`, **When** the parent searches a phrase, **Then** YouTube results appear (safe
   search strict, embeddable only), each with preview and "Add".
2. **Given** a YouTube link is pasted instead, **When** searched, **Then** that one video appears (works without
   a YouTube API key).
3. **Given** a category is selected in "Save to", **When** "Add" is pressed, **Then** the link is appended to
   that tab's column A, and the card shows "Added". A video already in that tab can't be added twice.

## Requirements
- **FR-001** `POST /api/auth/signin` checks `{ email, password }` (shared `signInSchema`) against
  `GrownUpKey!B1`/`B2`. It compares in constant time: email trimmed and case-insensitive, password trimmed. It
  sets an httpOnly, SameSite=Lax cookie (`ACCESS_TOKEN`, Secure in production) holding an HMAC-signed
  `{ email, exp, ver }`. `ver` is a hash of the current password, so changing B2 signs everyone out.
- **FR-002** `GET /api/auth/self`, `POST /api/auth/refresh` (re-issues the cookie), `POST /api/auth/signout`.
  An invalid session gets a 401 that also clears the cookie, so the proxy's cookie check can't loop.
- **FR-003** Sign-in is rate-limited: 5 wrong tries per client per 5 minutes → 429 + `Retry-After`.
- **FR-004** `authService` and `apiClient` refresh use these route handlers (target `app`), not the external
  API. The profile is kept in `useUserStore`, persisted to localStorage; the cookie is never readable by JS.
- **FR-005** The session key comes from the server-only `PARENT_SESSION_SECRET`, or else is derived from the
  service-account private key with a fixed label, so no new env is required — derived.
- **FR-006** Parent routes (`/api/parent/*`) require a valid session (401). Mutating ones also require a
  same-origin `Origin` header (403) — derived.
- **FR-007** `GET /api/parent/youtube/search?q=`: a YouTube link or id is looked up by itself through oEmbed.
  Otherwise it runs a YouTube Data API v3 search: server-only `YOUTUBE_API_KEY`, `type=video`,
  `safeSearch=strict`, `videoEmbeddable=true`, 12 results, cached 10 minutes. Without a key it answers 503 with
  a hint to paste a link.
- **FR-008** `POST /api/parent/videos { videoId, categorySlug }` appends the watch URL to that tab's column A.
  It answers 404 for an unknown category, 409 if the video is already in that tab, and 422 if YouTube says it
  can't be embedded. `DELETE /api/parent/videos?videoId=&categorySlug=` deletes every row in that tab whose
  link is that video (404 if none). Both clear the server catalog cache.
- **FR-009** The Sheets client uses the read-write `spreadsheets` scope. The service account needs Editor access
  to the sheet — derived.
- **FR-010** Portal shell (restyled `AppShell`): kids backdrop and fonts; logo, a "Grown-ups" badge, nav "My
  videos" / "Add videos" / "Kids view", and sign out. Responsive like the kids pages.
- **FR-011** `/dashboard`: category tiles (`?c=`), category heading with count and "Add videos", list of videos,
  each with preview (dialog with the normal YouTube embed) and remove (confirm dialog).
- **FR-012** `/dashboard/add`: a "Save to" category picker (`?c=` preselects), a search pill, and a result grid.
  Each result has preview and "Add"; it shows "Added" when already in the chosen category, plus which other
  categories have it.
- **FR-013** Sign-in page in the kids look; `signInSchema` drops the 8-character minimum (the sheet password
  may be shorter) — derived.
- **FR-014** The kids grown-ups panel links to the parent portal — derived.
- **FR-015** `SearchPill` is extracted from `SearchBox` so the kids search and the portal search share one
  component (DRY) — derived.
- **FR-016** E2E specs cover sign-in (good and bad), the category list, remove, search and add, with every
  route mocked in the browser — derived.
- **FR-018** Sign-in errors aren't masked: only a 401 reads "Invalid email or password."; any other failure
  (server, network, missing route) shows its own message. On a mismatch the server logs which field was wrong,
  never its value (mid-run: owner couldn't sign in although `B1`/`B2` were correct).
- **FR-019** `POST /api/auth/signin` returns the parent profile, and the client stores it directly. Sign-in no
  longer needs a second `GET auth/self` that could fail on its own. In development, 503 responses append the
  server's error text — derived while debugging the owner's sign-in.
- **FR-020** Phone-friendly portal (mid-run: "make this also mobile friendly/responsive that it is easy to
  add/view/remove songs", plus a screenshot of the cut-off nav row):
  - Below `md` the nav becomes a fixed bottom tab bar (`PortalNav`) and the top bar stays one row.
  - Video rows: small thumbnail beside the title, Preview/Remove as two full-width buttons.
  - Search results below 480px: compact rows with a full-width Add.
  - "Save to" pills scroll sideways in one row.
  - Toasts sit above the tab bar.
- **FR-021** The portal lives at `/parental` (`/parental/add`), not `/dashboard`. `/dashboard` and
  `/dashboard/add` redirect there at the edge, so old links still work (mid-run: "rename the portal instead of
  /dashboard make it /parental").
- **FR-017** Docs: `.env.example` (`YOUTUBE_API_KEY`, `PARENT_SESSION_SECRET`, Editor access); the
  `authentication`, `api-client`, `security` and `routing` skills; the `CLAUDE.md` overview — derived.

## Edge Cases
- B1/B2 empty → sign-in 503 "Parent sign-in isn't set up yet" (code review; M line).
- The password in B2 changes → existing cookies fail `ver` → 401 + cookie cleared → back to sign-in (code review).
- A tab is renamed between page load and add → slug no longer resolves → 404 "That category no longer exists"
  (code review).
- The same video is in a tab twice → remove deletes both rows (code review).
- Search with no API key → 503 hint; pasted links still work (e2e mocks 503 → hint shown).
- YouTube titles contain HTML entities → decoded (code review).

## Rules & skills check
Skills read: `coding-style`, `routing`, `authentication`, `api-client`, `security`, `forms`, `zustand`, `ui-ux`.
- Auth keeps the skill's shape: `useSignIn` → `authService.signIn` → `getSelf` → `useUserStore` (persisted);
  `AuthGuard` in `dashboard/layout.tsx`; `/dashboard` is already in `PROTECTED_ROUTES` and `robots.ts`. The
  session's token is httpOnly (rule 1); now set by this app's route handlers. The skill is updated.
- Route handlers: parse → `safeParse` → `src/lib/*.server.ts` → respond; `runtime = 'nodejs'`.
- Data: `useYouTubeSearch` (`QUERY_KEYS.youtubeSearch(q)`); `useAddVideo` / `useRemoveVideo` invalidate
  `QUERY_KEYS.catalog()`.
- Forms: sign-in keeps `signInSchema` + `FormInput`/`FormPassword`; search is a plain search pill (no
  validation beyond non-empty, re-checked on the server by `youTubeSearchSchema`).
- UI: kids tokens, fonts, `KIDS_STYLES`, `CategoryBar` (gains an `hrefFor` prop), `CategoryHeading`, `kids.css`.
- Security: new server-only env keys; CSP unchanged (the YouTube search API is called from the server;
  thumbnails and the embed are already allowed).

## Out of Scope
Creating, renaming or reordering categories (tabs); multiple parent accounts; password reset; moving a video
between categories in one step (remove + add); editing titles.

## Success Criteria
SC-001 `pnpm run lint` · SC-002 `pnpm run typecheck` · SC-003 `pnpm run build` exit 0 · SC-004 every FR built
and verified · SC-005 `pnpm test:e2e` passes with all routes mocked in the browser.

## Assumptions & Open Questions
- The portal was first kept at `/dashboard`; the owner then asked for `/parental` (FR-021).
- YouTube search needs a YouTube Data API v3 key from the owner (`YOUTUBE_API_KEY`); free quota is about 100
  searches a day. Without it, the parent can still add by pasting a link.
- "Save to zustand (local storage)" = the parent profile in the persisted `useUserStore`; the session token
  itself stays in an httpOnly cookie (CLAUDE.md: the session is never read or stored by JS).

### Run 2026-12-08
Mid-run: the owner reported "Invalid email or password." with correct details. Reading `GrownUpKey!A1:B3`
through the Sheets connector showed clean values (`B1` email, `B2` password, no hidden characters). The client
showed that message for every failure, hiding the real cause, so FR-018 was added. The real cause needs the
owner's next attempt (M007). Claude doesn't call the sign-in route while real credentials are loaded.
Sign-in debugging: after FR-018 the owner saw "Something went wrong." The dev log (`.next/dev/logs`) doesn't
record route-handler output, and Claude can't call the route with real credentials. So FR-019 removed the
second request, and development responses now carry the real error text. M007 stays open for the owner's next
attempt.
Rename: the portal folder moved `(protected)/dashboard` → `(protected)/parental` (`DashboardClient` →
`ParentalClient`); `ROUTES.DASHBOARD*` → `ROUTES.PARENTAL*`. Checklist paths below were updated to match.
