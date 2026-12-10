# Checklist: 30-minute break after every 40 minutes of watching

**Spec**: [spec.md](spec.md) · **Run**: 2026-12-10 · **Pre-run HEAD**: `f641c9e` · **Status**: Implemented

Pre-run `git status --short`: clean

## Implementation
- [x] T001 [FR-007] `WATCH_BREAK` limits + `CONST.WATCH_BREAK_STORAGE` — `src/core/constants.ts` · verified by typecheck
- [x] T002 [FR-007] break copy — `src/core/messages.ts` · verified by typecheck
- [x] T003 [FR-001][FR-002][FR-004][FR-005][FR-006] store — `src/stores/watch-break.store.ts`, `src/stores/index.ts` · verified by e2e
- [x] T004 [FR-001][FR-003] hook — `src/hooks/useWatchBreak.ts` · verified by e2e
- [x] T005 [FR-002][FR-003] `pause` on the player hook — `src/hooks/useYouTubePlayer.ts` · verified by e2e
- [x] T006 [FR-003] break cover — `src/components/player/BreakCover.tsx`, `src/components/player/index.ts` · verified by screenshot
- [x] T007 [FR-002][FR-003] player wiring — `src/components/player/KidsPlayer.tsx` · verified by e2e
- [x] T008 e2e specs — `e2e/kids.spec.ts` · verified by Playwright
- [x] T009 skill store list — `docs/skills/zustand/SKILL.md` · verified by review

## Verification
- [x] V001 `pnpm run lint` exits 0
- [x] V002 `pnpm run typecheck` exits 0
- [x] V003 `pnpm run build` exits 0 (or `n/a — docs only`)
- [x] V004 the "Checklist before shipping" of every skill read, run against the diff
- [x] V005 `docs/skills/` and `CLAUDE.md` still true
- [x] V006 UI: screenshots at desktop and ~540px (or `n/a — no UI change`)

## Manual checks
- [ ] M001 On the real device, watch 40 minutes of a real video: it pauses and the 30:00 countdown appears; after 30 minutes play works again.

## Gap list
None.

Pre-existing, not touched by this change: `e2e/home.spec.ts:9` "home page renders the kids top bar" fails on
both projects, also with this change stashed — it still expects the "Grown-ups" button that spec 005 replaced
with "Parental". Next step: update that assertion in its own task.

Evidence (after last edit): lint exit 0; typecheck exit 0; build exit 0; `pnpm exec playwright test e2e/`
46 passed, 2 failed (the pre-existing test above); the three new break specs in `e2e/kids.spec.ts` pass
(limit reached → `pause` called + countdown; seeded break survives reload and blocks K/Space/click; expired
break → Play shown). Player screenshots at 1366, 540 and 375px: countdown fits (the description line is hidden
below 480px). Coding-style, zustand and ui-ux shipping checklists run against the diff: no
`any`/`ts-ignore`/`console.log`, no hex or palette colours, `bg-sun text-on-sun` set together, store has
State/Actions, `initialState`, `CONST` key, `partialize`, selector, barrel.
