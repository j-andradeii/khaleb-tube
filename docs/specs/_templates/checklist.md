# Checklist: <title>

**Spec**: [spec.md](spec.md) · **Run**: YYYY-MM-DD HH:MM · **Pre-run HEAD**: `<sha>` · **Status**: In progress

Pre-run `git status --short`: <clean | list>

Format: `- [ ] ID [FR-00n] description — path · verified by <test path | check | manual — what to check>`

## Implementation
<!-- one T001… line per file created or changed, with the FR(s) it serves -->
- [ ] T001 [FR-001]

## Verification
- [ ] V001 `pnpm run lint` exits 0
- [ ] V002 `pnpm run typecheck` exits 0
- [ ] V003 `pnpm run build` exits 0 (or `n/a — docs only`)
- [ ] V004 the "Checklist before shipping" of every skill read, run against the diff
- [ ] V005 `docs/skills/` and `CLAUDE.md` still true
- [ ] V006 UI: screenshots at desktop and ~540px (or `n/a — no UI change`)

## Manual checks
<!-- one M001… line per requirement only a person can check (real API, deploy, real credentials) -->

## Gap list
_Filled in after verification._
