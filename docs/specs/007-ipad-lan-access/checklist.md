# Checklist: Videos show on an iPad / tablet

**Spec**: [spec.md](spec.md) · **Run**: 2027-01-01 · **Pre-run HEAD**: `c17ebac` · **Status**: Implemented

Pre-run `git status --short`: clean

Format: `- [ ] ID [FR-00n] description — path · verified by <test path | check | manual — what to check>`

## Implementation
- [x] T001 [FR-001,FR-003] Helper listing this machine's network IPv4 addresses — `src/lib/lan-hosts.ts` · verified by e2e/lan.spec.ts
- [x] T002 [FR-001] `allowedDevOrigins` from the helper — `next.config.ts` · verified by e2e/lan.spec.ts
- [x] T003 [FR-002] `upgrade-insecure-requests` only on https requests — `src/proxy.ts` · verified by response headers with and without `x-forwarded-proto: https`
- [x] T004 [FR-003] Spec over the network address — `e2e/lan.spec.ts` · verified by running it
- [x] T005 [FR-001,FR-002] Skill and README notes — `docs/skills/security/SKILL.md`, `README.md` · verified by reading the diff

## Verification
- [x] V001 `pnpm run lint` exits 0
- [x] V002 `pnpm run typecheck` exits 0
- [x] V003 `pnpm run build` exits 0
- [x] V004 the "Checklist before shipping" of every skill read, run against the diff
- [x] V005 `docs/skills/` and `CLAUDE.md` still true
- [x] V006 UI: WebKit iPad portrait and landscape over the network address, dev and production; desktop and ~540px

## Manual checks
- [ ] M001 [FR-001] Real iPad: restart `pnpm dev`, open the "Network" address it prints; the videos show and one plays

## Gap list
None.

Pre-existing, not touched by this change: `e2e/home.spec.ts:9` "home page renders the kids top bar" fails on both
Playwright projects; it looks for the old "Grown-ups" button. All other specs pass (48 of 50).
