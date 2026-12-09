# Checklist: Parental sign-in button and favicon

**Spec**: [spec.md](spec.md) · **Run**: 2026-12-09 13:35 · **Pre-run HEAD**: `c6a2fe0` · **Status**: Implemented

Pre-run `git status --short`: clean

## Implementation
- [x] T001 [FR-001] "Parental" link button — `src/components/kids/ParentalButton.tsx` · verified by e2e `e2e/kids.spec.ts`
- [x] T002 [FR-001] top bar renders it — `src/components/kids/TopBar.tsx` · verified by build + screenshot
- [x] T003 [FR-001] label `MESSAGE_PARENTAL` — `src/core/messages.ts` · verified by typecheck
- [x] T004 [FR-002] dialog components removed — `src/components/kids/GrownUpButton.tsx`, `GrownUpPanel.tsx`, `GrownUpUnlockForm.tsx` · verified by typecheck
- [x] T005 [FR-002] e2e grown-ups test replaced — `e2e/kids.spec.ts` · verified by Playwright
- [x] T006 [FR-002] skills updated — `docs/skills/routing/SKILL.md`, `docs/skills/ui-ux/SKILL.md` · verified by review
- [x] T007 [FR-003] favicon — `src/app/icon.svg` · verified by build route list + screenshot

## Verification
- [x] V001 `pnpm run lint` exits 0
- [x] V002 `pnpm run typecheck` exits 0
- [x] V003 `pnpm run build` exits 0
- [x] V004 the "Checklist before shipping" of every skill read, run against the diff
- [x] V005 `docs/skills/` and `CLAUDE.md` still true
- [x] V006 UI: screenshots at desktop and ~540px

## Manual checks
- [ ] M001 Sign in from the "Parental" button with the real sheet B1/B2 credentials and land on `/parental`.

## Gap list
None.

Evidence (after last edit): lint exit 0; typecheck exit 0; build exit 0 (route `/icon.svg` listed);
`pnpm exec playwright test e2e/kids.spec.ts` 20 passed; screenshots at 1366, 540 and 375px show the "Parental"
pill beside the timer; `/icon.svg` renders the red play badge. Coding-style, ui-ux and routing shipping
checklists run against the diff: no `any`/`ts-ignore`/`console.log`; colours from tokens (`kidsButton`).
Also removed the nine dialog-only strings from `src/core/messages.ts` that nothing used any more.
