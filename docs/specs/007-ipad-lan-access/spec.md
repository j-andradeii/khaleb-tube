# Feature Specification: Videos show on an iPad / tablet

**Issue**: none · **Branch**: `fix/ipad-lan-access` · **Created**: 2027-01-01 · **Status**: Implemented

## Overview
An iPad that opens the app through the computer's network address shows only grey placeholders. The layout is
fine at tablet sizes; the page's JavaScript never starts. Under `pnpm dev`, Next blocks the dev connection
(`/_next/hmr`) from any host but localhost. Under `pnpm start`, the CSP's `upgrade-insecure-requests` makes
Safari ask for every script and stylesheet over https, which a plain-http server can't answer.

## Source (verbatim)
> can you impelement fix for ipad/tabs because it is not displaying there; I just test on my ipad and no vidoes are displayed

## User Scenarios & Acceptance
### Story 1 — Watch on a tablet (Priority: P1)
1. **Given** `pnpm dev` or `pnpm start` on the computer, **When** an iPad on the same Wi-Fi opens `http://<computer-ip>:3205`, **Then** the categories and videos show, and the timer counts.
2. **Given** that page, **When** a video is opened, **Then** the watch page shows the player and "Up next".

## Requirements
- **FR-001** The dev server accepts its own machine's network addresses, and no other extra host — derived
- **FR-002** `upgrade-insecure-requests` is sent in production only when the request came over https — derived
- **FR-003** An e2e spec opens the app through the network address and sees the videos — derived

## Edge Cases
- https deployment behind a TLS proxy: `x-forwarded-proto: https` keeps the directive (header check).
- No network: the address list is empty and the e2e spec is skipped.
- The computer's address changes while `pnpm dev` runs: restart it (noted in the README).

## Rules & skills check
Read: `coding-style`, `ui-ux`, `security`, `api-client`. One helper (`src/lib/lan-hosts.ts`) serves both
`next.config.ts` and the e2e spec (DRY). Exact addresses, not wildcards, keep the dev-server check narrow. The
rest of the CSP is unchanged. `security` skill updated. No UI code changes.

## Out of Scope
- Parent sign-in over plain http with `pnpm start`: the session cookie is `Secure` in production on purpose.
- Layout changes: none needed at iPad sizes.

## Success Criteria
SC-001 `pnpm run lint` · SC-002 `pnpm run typecheck` · SC-003 `pnpm run build` exit 0 · SC-004 every FR built
and verified · SC-005 WebKit with iPad profiles shows the videos over the network address, dev and production

## Assumptions & Open Questions
- Assumed the iPad used the computer's network address; the request doesn't say. A deployed https site is not
  affected by either cause.
