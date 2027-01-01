# Feature Specification: Keep the videos when YouTube refuses the server

**Issue**: none · **Branch**: `fix/ipad-lan-access` · **Created**: 2027-01-01 · **Status**: Implemented

## Overview
The deployed site suddenly shows no videos, with no deploy in between. The catalog drops every video whose
oEmbed lookup is refused (400/401/403/404) and remembers that for 24 h. If YouTube refuses the hosting server
itself, the whole list disappears. Refusals are no longer remembered, and a refusal of most of the list is read
as YouTube blocking the server, so the videos stay.

## Source (verbatim)
> the issue is when i go to https://khaleb-tube.vercel.app/ then no videos shown

> i was able to use it before but right it sddenly dont show the videos

> fix the issue

## User Scenarios & Acceptance
### Story 1 — The list survives a YouTube block (Priority: P1)
1. **Given** YouTube refuses every lookup, **When** the catalog is built, **Then** every video in the sheet is listed.
2. **Given** one private video among playable ones, **When** the catalog is built, **Then** only that one is left out.

## Requirements
- **FR-001** When more than half of the sheet's videos are refused, the refused ones stay, with the fallback title `Video` — derived
- **FR-002** A refusal is not cached; it is looked up again on the next catalog build — derived
- **FR-003** A few refused videos are still left out (spec 003 FR-003 unchanged) — derived

## Edge Cases
- Part of the list still cached when the block starts: more than half refused → all kept (scratch test).
- A kept video that really can't play: the player already moves on to the next one.

## Rules & skills check
Read: `coding-style`, `api-client` (rule 8, server-side calls), `security`. No new call, key or domain.

## Out of Scope
- The Google Sheet being unreachable (sharing, key or Vercel env): owner's settings, shown as
  "We couldn't load the videos right now."

## Success Criteria
SC-001 `pnpm run lint` · SC-002 `pnpm run typecheck` · SC-003 `pnpm run build` exit 0 · SC-004 every FR built
and verified

## Assumptions & Open Questions
- Not confirmed as the cause on the live site: `/api/catalog` there has not been looked at yet (M001).
