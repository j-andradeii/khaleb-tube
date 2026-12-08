# Checklist: Rename project to khaleb-tube

**Spec**: [spec.md](spec.md) · **Run**: 2026-12-08 · **Pre-run HEAD**: none (no commits yet) · **Status**: Implemented

Pre-run `git status --short`: every file untracked (no commits since `001-project-bootstrap`).

Format: `- [ ] ID [FR-00n] description — path · verified by <test path | check | manual — what to check>`

## Implementation
- [x] T001 [FR-001] folder renamed — `WEB-APPS/khaleb-tube` · verified by `ls WEB-APPS` (no `nextjs-boilerplate`)
- [x] T002 [FR-002] package name — `package.json` · verified by reading (`"name": "khaleb-tube"`)
- [x] T003 [FR-003] title and overview — `README.md`, `CLAUDE.md` · verified by `grep -rn nextjs-boilerplate` (hits only in `docs/specs/001-*`, `002-*`)
- [x] T004 spec, checklist, index row — `docs/specs/002-rename-khaleb-tube/`, `docs/specs/README.md` · verified by reading

## Verification
- [x] V001 `pnpm run lint` exits 0
- [x] V002 `pnpm run typecheck` exits 0
- [x] V003 `pnpm run build` exits 0 (from the new path, after `rm -rf .next` and `pnpm install`)
- [x] V004 the "Checklist before shipping" of every skill read — n/a, no skill matches a rename and no `src/` file changed
- [x] V005 `docs/skills/` and `CLAUDE.md` still true
- [x] V006 UI — n/a — no UI change

## Manual checks
None.

## Gap list
None.
