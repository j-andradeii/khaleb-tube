# Feature Specification: Rename project to khaleb-tube

**Issue**: none · **Branch**: `main` · **Created**: 2026-12-08 · **Status**: Implemented

## Overview
The project is renamed from `nextjs-boilerplate` to `khaleb-tube`: its folder, the package name, and where the
docs name the project. Nothing else about the code changes.

## Source (verbatim)
> can you rename that project to khaleb-tube

## User Scenarios & Acceptance
### Story 1 — The project is called khaleb-tube (Priority: P1)
1. **Given** the renamed project, **When** the developer opens `WEB-APPS/khaleb-tube`, **Then** `package.json`,
   `README.md` and `CLAUDE.md` name it `khaleb-tube`, and lint, type check and build still pass from the new path.

## Requirements
- **FR-001** Folder `WEB-APPS/nextjs-boilerplate` becomes `WEB-APPS/khaleb-tube`.
- **FR-002** `package.json` `name` is `khaleb-tube`.
- **FR-003** `README.md` title and `CLAUDE.md` overview name the project `khaleb-tube`.
- **FR-004** The app still builds and runs from the new path — derived.

## Edge Cases
- `.next` cache holds absolute paths from the old folder → deleted and rebuilt (V003).
- pnpm `node_modules` links → `pnpm install` re-run from the new path (V003).

## Rules & skills check
No skill matches a rename. No `src/` code changes. `docs/specs/001-project-bootstrap/` keeps the old name: it is
the record of that run (verbatim source).

## Out of Scope
The display name (`NEXT_PUBLIC_APP_NAME`, default `My App` in `src/core/config.ts`), branding, git remote.

## Success Criteria
SC-001 `pnpm run lint` · SC-002 `pnpm run typecheck` · SC-003 `pnpm run build` exit 0 · SC-004 every FR built
and verified.

## Assumptions & Open Questions
- "Project" read as the folder, package and docs names, not the user-facing app title.
