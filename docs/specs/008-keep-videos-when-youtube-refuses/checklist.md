# Checklist: Keep the videos when YouTube refuses the server

**Spec**: [spec.md](spec.md) · **Run**: 2027-01-01 · **Pre-run HEAD**: `ee4565b` · **Status**: Implemented

Pre-run `git status --short`: clean

Format: `- [ ] ID [FR-00n] description — path · verified by <test path | check | manual — what to check>`

## Implementation
- [x] T001 [FR-002] Refusals thrown, so never cached — `src/lib/youtube-oembed.server.ts` · verified by scratch test: refused video back on the next build
- [x] T002 [FR-001,FR-003] Keep all when over half are refused, drop a few — `src/lib/catalog.server.ts` · verified by scratch test: 4 of 4 refused → 4 kept; 5 of 9 → 9 kept; 1 of 4 → 3 kept
- [x] T003 [FR-001,FR-002] Skill note — `docs/skills/api-client/SKILL.md` · verified by reading the diff

## Verification
- [x] V001 `pnpm run lint` exits 0
- [x] V002 `pnpm run typecheck` exits 0
- [x] V003 `pnpm run build` exits 0
- [x] V004 the "Checklist before shipping" of every skill read, run against the diff
- [x] V005 `docs/skills/` and `CLAUDE.md` still true
- [x] V006 UI: `n/a — no UI change`

## Manual checks
- [ ] M001 [FR-001] After the deploy, `/api/catalog` on the live site lists the videos, and the iPad shows them

## Gap list
None. The scratch test (fake Google and YouTube) is not in the repo: Playwright can't import `server-only`
modules without extra Node flags. Pre-existing: `e2e/home.spec.ts:9` still looks for the old "Grown-ups" button.
