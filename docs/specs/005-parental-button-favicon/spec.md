# Feature Specification: Parental sign-in button and favicon

**Issue**: none · **Branch**: `main` · **Created**: 2026-12-09 · **Status**: Implemented

## Overview
The grey lock in the kids top bar (which opened the grown-up passcode dialog) becomes a pill button labelled
"Parental" that goes to the parent sign-in (`/signin`; a signed-in parent is redirected on to `/parental` by
`proxy.ts`). The app also gets a favicon: the red rounded play badge used by `BrandLogo` (YouTube shape).

## Source (verbatim)
> on the top bar can you change the lock button to a parental sign in button; make the button name Parental
> and can you make the icon favicon to yt

## User Scenarios & Acceptance
### Story 1 — Parent opens sign-in from the top bar (Priority: P1)
1. **Given** the kids home, **When** the parent clicks "Parental", **Then** the browser goes to `/signin`.
### Story 2 — Tab icon (Priority: P2)
1. **Given** any page, **When** it loads, **Then** the browser tab shows a red rounded badge with a white play triangle.

## Requirements
- **FR-001** The top-bar lock is replaced by a link button labelled "Parental" pointing at `ROUTES.SIGNIN`.
- **FR-002** The passcode dialog components it opened (`GrownUpButton`, `GrownUpPanel`, `GrownUpUnlockForm`) are removed, and the e2e spec and skills that described them are updated — derived
- **FR-003** A favicon `src/app/icon.svg` shows a red (`#ff0000`, `--color-brand-bright`) rounded badge with a white play triangle.

## Edge Cases
- Parent already signed in: `proxy.ts` redirects `/signin` → `/parental` (existing behaviour) — e2e not added (needs a cookie).
- Narrow phones (~360–540px): the button must fit beside the timer on the first row — visual check at ~540px.

## Rules & skills check
Skills read: `coding-style`, `ui-ux`, `routing`. The button is a `next/link` styled with `kidsButton('chip','sm')`
(theme tokens, background + text set together), so `TopBar` stays a Server Component. Route from `ROUTES`.
Label in `Messages`. Favicon via the App Router `icon.svg` file convention. Skills updated: `routing`, `ui-ux`.

## Out of Scope
Removing the now-unused passcode API (`api/grown-up/verify`, `useVerifyGrownUpKey`, `grown-up.schema.ts`).
Moving "Reset timer" / "Reload video list" into the parent portal.

## Success Criteria
SC-001 `pnpm run lint` · SC-002 `pnpm run typecheck` · SC-003 `pnpm run build` exit 0 · SC-004 every FR built
and verified ·

## Assumptions & Open Questions
- "Parental sign in" = the existing parent-portal sign-in page `/signin`.
- "favicon to yt" = a YouTube-style red play badge drawn for this app, not YouTube's trademarked logo file.
- The grown-ups dialog's "Reset timer" and "Reload video list" are no longer reachable from the UI — owner to decide whether to add them to the portal.
