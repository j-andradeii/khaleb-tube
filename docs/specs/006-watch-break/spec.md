# Feature Specification: 30-minute break after every 40 minutes of watching

**Issue**: none · **Branch**: `main` · **Created**: 2026-12-10 · **Status**: Implemented

## Overview
The kids player enforces a rest: after 40 minutes of video actually playing, the video is paused and the player
is covered by a 30-minute countdown. Play is blocked until the countdown reaches zero; then the watch counter
starts again from 0. Watch time and the break end time are kept in `localStorage`, so a reload, a new tab or a
closed browser doesn't skip the break.

## Source (verbatim)
> on the kids kids view when the kid is watching '…/src/app/(kids)'; I want you to add a 30 minute break for every
> 40minute of watching session; for example the kid will watch for 40minutes stright; then there will be a 30
> minute break; pause the video and show the 30 minute countdown

## User Scenarios & Acceptance
### Story 1 — Break after 40 minutes (Priority: P1)
1. **Given** a child has watched 40 minutes of video, **When** the 40th minute passes, **Then** the video pauses
   and the player shows "Time for a break!" with a 30:00 countdown that counts down each second.
2. **Given** a break is running, **When** the child presses play, Space/K, reloads, opens another video or a new
   tab, **Then** the break screen stays and the video does not play.
3. **Given** the countdown reaches 0:00, **When** it ends, **Then** the break screen goes away, play works again,
   and a new 40-minute window starts.

## Requirements
- **FR-001** Count seconds only while the video is playing (not loading, paused, ended or with the tab hidden).
- **FR-002** At 40 minutes of counted watching, start a 30-minute break: pause the video.
- **FR-003** During a break the player shows a cover with a live `m:ss` countdown, and controls, clicks and keys
  can't start playback; a video that autoplays during a break is paused at once.
- **FR-004** Watch seconds and the break end time persist in `localStorage` (break end as an absolute time).
- **FR-005** When the break ends, the watch counter resets to 0. — derived
- **FR-006** A natural pause of 30 minutes or more since the last watched second also resets the counter to 0
  (the child already rested). — derived
- **FR-007** Limits live in `src/core/constants.ts` (`WATCH_BREAK`), copy in `Messages`.

## Edge Cases
- Reload / new tab during a break → break still shown (e2e: seeded break).
- Counter just under the limit, then play → break starts and `pause` is called (e2e).
- Video autoplays during a break (next video) → effect pauses it (e2e: seeded break, `pause` recorded).
- Native fullscreen → the cover is inside the player frame, so it shows in fullscreen too (by design).

## Rules & skills check
Skills read: `coding-style`, `zustand`, `ui-ux`. New store `watch-break.store.ts` (client UI state, State/Actions
split, `CONST.WATCH_BREAK_STORAGE` key, `partialize` with only the three numbers, `skipHydration` +
`rehydrate()` after mount so server and first client render agree). Logic in the store and a hook
(`useWatchBreak`); the cover is a presentational component on `PlayerCover`. Colours from tokens (`player`,
`sun`). `zustand` skill's store list updated.

## Out of Scope
Parent override to end a break early; configuring the limits from the sheet or the parent portal; a break
indicator in the top bar or on the home page.

## Success Criteria
SC-001 `pnpm run lint` · SC-002 `pnpm run typecheck` · SC-003 `pnpm run build` exit 0 · SC-004 every FR built
and verified · SC-005 `e2e/kids.spec.ts` passes.

## Assumptions & Open Questions
- "Watching" means video playing time, not time on the site (the existing screen-time pill keeps counting
  page time).
- Clearing site data resets the break; acceptable for a child's tablet.
