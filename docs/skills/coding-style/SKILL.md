---
name: coding-style
description: |
  Coding style: where files go and how they are named, the page.tsx + <Name>Client.tsx split, 'use client'
  placement, named exports + barrels, the file header comment, @/ imports, comments that explain why, SOLID and
  DRY for every component / hook / helper, and the lint + tsc bar.

  Use when: writing or changing any TypeScript/TSX in src/ (every code task); naming a file, component, hook,
  store, schema or type; choosing where a helper lives; splitting or extracting code; reviewing a diff.

  Keywords: naming, folder, barrel, index.ts, 'use client', Client.tsx, page.tsx, header comment, @/ alias,
  React.memo, named export, comments, lint, tsc, SOLID, DRY, refactor
---

# Coding style

Write new code so it reads like the files next to it: every file opens with a short header block, every
non-obvious line says *why*, and each concern has one home folder.

## The rules

1. **One home per concern.** Put the file in the folder "Where things live" names; don't invent a new
   top-level folder under `src/`. *Why:* every reader (and every skill) finds things by folder.
2. **File names by kind.**
   | Kind | Name | Example |
   |---|---|---|
   | Component | `PascalCase.tsx` | `components/layout/AppShell.tsx` |
   | Page client island | `<Name>Client.tsx` next to `page.tsx` | `app/(auth)/signin/SignInClient.tsx` |
   | Hook | `useCamelCase.ts` | `hooks/useAuth.ts`, `hooks/queries/useSelf.ts` |
   | Store | `<kebab>.store.ts` | `stores/user.store.ts` |
   | Zod schema | `<kebab>.schema.ts` | `models/schemas/auth.schema.ts` |
   | Types / DTOs | `<kebab>.types.ts` | `models/auth.types.ts` |
   | Service | `<kebab>.service.ts` | `services/auth.service.ts` |
   | Helper | `<kebab>.ts` | `lib/query-keys.ts`, `components/forms/input-formatters.ts` |
   | Page CSS | `<feature>.css` | `styles/public.css` |
3. **Every file opens with a header comment** — `/** Title \n * \n * What it is and why. */` — except configs.
   *Why:* the header is the summary a reader gets top-down.
4. **Comments explain why, not what.** Name the constraint behind a choice. No commented-out code; no
   `console.log` in client code.
5. **`'use client'` only where needed** — state, effects, event handlers, browser APIs, PrimeReact, React Query
   hooks — right after the header comment. `page.tsx` stays a Server Component. *Why:* metadata and SEO stay on
   the server (`routing`).
6. **Exports.** Named exports for components, hooks, stores, schemas and helpers, re-exported from the folder's
   `index.ts`. `page.tsx`, `layout.tsx` and `<Name>Client.tsx` use `export default function`.
7. **Imports use `@/`**, never `../../`. Same-folder siblings use `./`.
8. **Components:** function components; props as `interface <Name>Props` above the component; defaults in the
   destructuring; `React.memo` only for reusable form inputs; ids from `useId()`.
9. **Types:** `strict` is on. No `any`, no `@ts-ignore`; `unknown` + a narrow cast. Form types from `z.infer`.
   Constants `as const`. API DTOs in `models/*.types.ts`, not in stores or components.
10. **Strings and constants live in `src/core`.** Routes in `ROUTES`, keys in `CONST`, copy in `Messages` /
    `FORM_MESSAGES`. Static content in `src/data`.
11. **Formatting:** 2-space indent, single quotes, semicolons, trailing commas in multi-line literals.
12. **Done means:** `pnpm run lint` exits 0 with no warnings and `pnpm run typecheck` exits 0.
13. **SOLID and DRY, always** (below).

## SOLID and DRY

| Principle | Here it means |
|---|---|
| **S** — Single responsibility | A component renders; fetching sits in `hooks/queries` / `hooks/mutations`; mapping in `src/lib`; validation in a Zod schema. A route handler parses → validates → calls a lib helper → responds. Past ~250 lines is a split signal. |
| **O** — Open/closed | Extend by data or props, not by a growing `if`/`switch`: `QUERY_KEYS`, `INPUT_FORMATTERS`, config maps, `variant` props, `children`. |
| **L** — Liskov | A wrapper honours the contract of what it wraps (`name`, `disabled`, `onChange` mean the same). |
| **I** — Interface segregation | Small props; no optional prop only one caller needs. Hooks return only what callers use. |
| **D** — Dependency inversion | Components call hooks, hooks call `apiClient` (never `fetch`), config comes from `core/config.ts`, copy from `src/core`. |
| **DRY** | Search before writing (`grep -rn` in `src/lib`, `src/core`, `src/hooks`, `src/components`). The **second** copy of logic, JSX, a class string, constant or type is extracted to its home folder. |

**Touched code** that breaks SOLID/DRY is refactored in the same task (behaviour unchanged, an FR + T line in
the spec). Untouched files are left alone. **Don't over-apply:** extract on the second real repeat; no
wrapper with a single caller.

## Where things live

| Path | What goes there |
|---|---|
| `src/app/(public)/<route>/page.tsx` (+ `<Name>Client.tsx`) | public pages |
| `src/app/(auth)/<route>/` | sign-in style pages |
| `src/app/(protected)/<area>/` | signed-in pages (area `layout.tsx` has `AuthGuard`) |
| `src/app/api/**/route.ts` | route handlers (server only) |
| `src/components/<area>/` | shared components: `forms`, `layout`, `providers`, `ui` (+ new areas as needed) |
| `src/core/` | config, constants, messages, storage, date + string utils |
| `src/data/` | static content |
| `src/guards/` | `AuthGuard`, `RoleGuard` |
| `src/hooks/` | UI hooks; `queries/` and `mutations/` for TanStack Query |
| `src/lib/` | helpers shared by route handlers and pages |
| `src/models/` | `*.types.ts`, `enums/`, `schemas/*.schema.ts` |
| `src/services/` | `api-client.ts`, `*.service.ts` |
| `src/stores/` | Zustand stores |
| `src/styles/` | page-scoped CSS |

## Legacy and drift

None yet. Add an entry when code that new code must not copy lands.

## Checklist before shipping

- [ ] Each new file is in its home folder with the rule-2 name and a header comment
- [ ] `'use client'` only on files that need it; pages and layouts still Server Components (area layouts with a guard excepted)
- [ ] `@/` imports; barrels updated
- [ ] `git diff -U0 | grep -E "^\+.*(: any\b|as any\b|@ts-ignore|console\.log)"` is empty
- [ ] SOLID: one responsibility, small props, extends by data/props, reaches API/config/copy through `apiClient`, `core/config.ts`, `src/core`
- [ ] DRY: nothing added that already exists; a second copy was extracted
- [ ] Touched code that broke SOLID/DRY was refactored, each refactor an FR + T line
- [ ] `pnpm run lint` and `pnpm run typecheck` exit 0

## Related skills

[`routing`](../routing/SKILL.md), [`api-client`](../api-client/SKILL.md), [`forms`](../forms/SKILL.md), [`ui-ux`](../ui-ux/SKILL.md)
