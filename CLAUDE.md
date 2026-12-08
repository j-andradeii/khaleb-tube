# CLAUDE.md

This file guides Claude Code (claude.ai/code) in this repository.

## Project overview

`khaleb-tube` is a YouTube-Kids-style video app on Next.js 16 App Router (React 19, TypeScript strict, Tailwind
v4 + PrimeReact `lara-light-blue`). It plays only the videos listed in a Google Sheet (one tab per category,
links in column A, passcode in `GrownUpKey!A1`), read on the server by `src/lib/*.server.ts`. The child's pages
live in `(kids)` (home, `/watch?v=`), other public pages in `(public)`, parent sign-in in `(auth)`, and the
parent portal (view, search, add and remove videos per category) in `(protected)/parental` (`/parental`). The parent signs in
with `GrownUpKey!B1/B2` through this app's own route handlers (`src/app/api/auth/*`, httpOnly cookie). The
browser calls them and the other route handlers in `src/app/api` through `src/services/api-client.ts`. Server state is TanStack Query v5; client
state is Zustand 5; forms are React Hook Form 7 + Zod 4 + the PrimeReact wrappers in `src/components/forms`.

```
src/
  app/           (kids)/ (public)/ (auth)/ (protected)/  route groups · api/ route handlers · layout.tsx globals.css sitemap.ts robots.ts manifest.ts
  components/    forms/ kids/ layout/ player/ providers/ ui/
  core/          config.ts constants.ts messages.ts form-message.ts local-storage.ts date-utils.ts utils.ts
  data/          site-metadata.ts  (static content)
  guards/        AuthGuard.tsx (AuthGuard, RoleGuard)
  hooks/         queries/ mutations/ useAuth.ts
  lib/           query-client.ts query-keys.ts  (server + shared helpers)
  models/        *.types.ts enums/ schemas/*.schema.ts
  services/      api-client.ts auth.service.ts
  stores/        *.store.ts (Zustand)
  styles/        page-scoped CSS (public.css)
  proxy.ts       security headers + cookie redirects (Next 16 name for middleware.ts)
docs/            skills/  specs/
e2e/             Playwright specs (baseURL http://localhost:3205)
```

## Commands

```bash
pnpm run lint        # ESLint (next core-web-vitals + typescript). Exit 0, no warnings
pnpm run typecheck   # tsc --noEmit
pnpm run build       # next build
pnpm dev             # next dev on port 3205 — only one `next dev` may run; check `lsof -i :3205` first
pnpm test:e2e        # Playwright (starts `pnpm dev` on 3205 unless one is running)
```

## Every task, in order (Required)

1. **Read the matching skills** (below), before planning.
2. **Plan**, then **write the spec** (below), before the first edit.
3. **Build** it, following the skills you read.
4. **Verify**: `pnpm run lint`, `pnpm run typecheck`, `pnpm run build`. A UI change also gets a visual check
   (`ui-ux` skill): dev server on 3205, desktop and ~540px width.
5. **Tick the checklist** from evidence.
6. **Report**, naming the spec folder and `Checklist: <x>/<y> ticked, <g> gaps, <m> manual checks open`.

## External side effects: the owner runs them, never Claude (Required)

Claude never:

- deploys (`vercel`, `vercel deploy`, `vercel build --prod`) or pulls env (`vercel env pull`, `vercel pull`);
- submits a form, or `curl`s an `src/app/api/*` route, while the server has real third-party credentials loaded;
- calls the external API with a real account;
- reads, prints or commits a `.env*` file other than `.env.example`.

Instead: give the owner the exact command or click path and what to look for, and continue from what the owner
shares. In a checklist, those checks are **M** lines, never ticked by Claude. Lint, type check, build, a dev
server that only renders pages, and Playwright specs that only navigate stay with Claude.

## Before every task: read the project skills (Required)

Every task starts from the skills in `docs/skills/`. Their index loads with this file:

@docs/skills/README.md

1. **Open the `SKILL.md` of every skill whose "Use when" matches**, before planning. Every code task opens
   `coding-style`. A task that matches no skill says so in its spec.
2. **Precedence for how to write code: this file > the skills.** About what exists, the code wins: a skill or
   a line of this file that names a missing file or a wrong signature is fixed in the same change.
3. **Don't copy the drift.** Each skill's "Legacy and drift" lists what the code does today that new code must
   not repeat. Fixing a drift item is its own task unless the request asks for it — except SOLID/DRY: code a
   task touches that breaks them is refactored in that task (`coding-style` "SOLID and DRY").
4. **Run each opened skill's "Checklist before shipping"** against the diff before reporting (V004).
5. **Keep the skills true.** A change to a documented pattern updates its skill in the same change.
6. **Never paste a secret, token, `.env*` value, real name or email** into a skill, spec, test or commit.

## Every task leaves a spec: `docs/specs/NNN-<slug>/` (Required)

Every task that changes the repository (feature, fix, refactor, config, content, docs) leaves a folder with two
files: `spec.md`, what was planned, and `checklist.md`, what was proven. Questions and reviews that change
nothing don't. Templates: `docs/specs/_templates/`.

1. **Write the spec before the first edit**, once the plan is final.
   - Note the pre-run `git rev-parse HEAD` and `git status --short`. The checklist is ticked against them.
   - The folder is `docs/specs/NNN-<slug>/`: `NNN` is one more than the highest number there
     (`ls docs/specs | grep -E '^[0-9]{3}-' | tail -1`, or `001`), `<slug>` is 2–5 kebab-case words.
   - Follow-up work on the same task updates that folder and adds a `### Run YYYY-MM-DD` note.
   - Copy both templates, fill them in with every box `[ ]`, and add a row to `docs/specs/README.md` with
     status `Draft`.
2. **Verify** with the commands above, after the last edit. A docs-only change (every changed path is
   `*.md`) marks the build line `n/a — docs only`; lint and type check still run. A failure in a file the
   change didn't touch is pre-existing: name it in the gap list, don't fix it unless asked.
3. **Tick the checklist from evidence, never from memory.**
   - Tick a **T** line only when its path is in `git diff --name-only <pre-run HEAD>` or new in
     `git status --short`, and its "verified by" holds. A sub-agent's account of its own work isn't evidence.
   - Tick a **V** line only from a check run after the last edit.
   - Leave **M** lines for a person.
   - A line that can't be ticked stays `[ ]` with a gap-list line `ID — what's missing — why — next step`;
     when nothing is missing, the gap list says `None.`
   - Never reword or drop a line to make it pass. If the scope changed, update the spec and add a Run note.
   - Status (both files and the README row): `Implemented` (every T and V ticked), `Awaiting verification`,
     `Implemented with gaps`, or `Failed`.
4. **Report it**: the final message names the folder and gives the checklist count.

What goes in the files: only what the plan and the request support (an empty section says "none"); no
secrets or personal data (use `<token>`, `<email>`); user-facing strings, routes and field names copied
exactly; dates `YYYY-MM-DD`; repo-relative paths. The spec is committed with the code, in the same PR.

## Key rules (details in the skills)

- **Standing rule — SOLID and DRY.** Every component, hook, store, helper and route handler has one
  responsibility, small props, extends by data/props, and depends on the app's abstractions (`apiClient`,
  `src/lib`, `src/core`); nothing is written twice. New code follows it, and code a task touches is refactored
  to it in the same task (`coding-style`).
- Pages are Server Components that export `metadata` and render one `<Name>Client />` island; `'use client'`
  only where state, effects or PrimeReact need it (`routing`, `coding-style`).
- Server state lives in TanStack Query with `QUERY_KEYS.*()`; every mutation invalidates the keys it changes;
  Zustand holds client/UI state only (`api-client`, `zustand`).
- External-API calls go through `apiClient` with `{ target: 'api' }`; forms that post to `src/app/api/*`
  route handlers are re-validated there with the same Zod schema (`api-client`, `security`).
- Forms: Zod schema in `src/models/schemas`, `useForm` + `zodResolver` + `FormProvider`, the `Form*` wrappers,
  `handleSubmit(onSubmit, scrollToError)` (`forms`).
- Signed-in routes sit under `(protected)` behind `AuthGuard`; the session lives in httpOnly cookies set by the
  API and is never read or stored by JS (`authentication`, `security`).
- **Standing rule — stay on the theme.** Colours, radii and shadows come from the tokens in
  `src/app/globals.css`; every coloured surface sets background and text colour together; a missing value
  becomes a token first (`ui-ux`).
