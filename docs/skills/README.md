# Project skills

`CLAUDE.md` imports this index. Before planning any task, open the `SKILL.md` of **every** skill whose "Use
when" matches. Every code task also opens `coding-style`.

| Skill (folder) | Covers | Open it when the task… |
|---|---|---|
| [`coding-style/`](coding-style/SKILL.md) | File names and folders, `'use client'` placement, exports and barrels, header comments, `@/` imports, page + `*Client` split, comments that explain *why*, SOLID and DRY, lint/tsc bar | writes or changes any code in `src/` (every code task) |
| [`routing/`](routing/SKILL.md) | Route groups `(public)`/`(auth)`/`(protected)`, layouts, `ROUTES`, `proxy.ts` matcher and redirects, `page.tsx` + `*Client.tsx`, metadata, sitemap, robots, route handlers | adds or moves a page, layout, route handler, redirect or `ROUTES` entry; changes metadata, sitemap or robots |
| [`api-client/`](api-client/SKILL.md) | `apiClient` (`target: 'app' \| 'api'`), `ApiResponse`/`ApiError`, `QUERY_KEYS`, `queryClient` defaults, query and mutation hooks, invalidation | adds or changes a call to the external API or a route handler, a query/mutation hook, a query key, caching or loading state |
| [`authentication/`](authentication/SKILL.md) | `auth.service.ts`, `GET self`, `useUserStore`, `AuthGuard`/`RoleGuard`, `useAuth`, `useSignIn`, refresh, sign-out, `returnUrl` | touches sign-in, sign-out, guards, roles, the user store or session expiry |
| [`forms/`](forms/SKILL.md) | Zod 4 schemas, `useForm` + `zodResolver` + `FormProvider`, the `Form*` wrappers, `input-formatters.ts`, `useScrollToFirstError`, submit + error display | adds or changes a form, a schema or a `Form*` component |
| [`zustand/`](zustand/SKILL.md) | Stores, `State`/`Actions` split, `persist` + `partialize`, selectors, `getState()` outside React | adds or changes a store or shared UI state |
| [`security/`](security/SKILL.md) | `proxy.ts` headers and CSP, httpOnly cookies, env keys and `NEXT_PUBLIC_*`, route-handler validation, open redirects, secrets | touches `proxy.ts`, CSP, headers, `core/config.ts`, an env key, a route handler, or adds an external domain |
| [`ui-ux/`](ui-ux/SKILL.md) | Tokens in `globals.css`, Tailwind names, PrimeReact theme, typography, contrast, layout, a11y, visual verification | changes anything a user sees |

## Common combinations

| Task | Skills |
|---|---|
| New public page | `routing`, `ui-ux` (+ `forms`, `security` if it has a form) |
| New signed-in page with data | `routing`, `authentication`, `api-client`, `ui-ux` (+ `forms` for edits) |
| New external-API call | `api-client` (+ `authentication` for session behaviour) |
| New route handler | `routing`, `security`, `api-client` |
| Login, logout, roles, session | `authentication`, `security`, `zustand` |
| UI state shared by siblings | `zustand` |
| CSS / design fix | `ui-ux` |
| CSP, headers, env key | `security` |
| Bug fix | the skill for the layer it's in |

## How to use them

1. **Precedence: `CLAUDE.md` > these skills.** About what exists in the code, the code wins: a skill that names
   a missing file or a wrong signature is fixed in the same change.
2. **Rules are for new code.** Each skill's "Legacy and drift" lists what the code does today that new code must
   not repeat. Exception: SOLID/DRY — code a task touches that breaks them is refactored in that task.
3. **Run each opened skill's "Checklist before shipping"** against the diff (spec checklist line V004).
4. **Keep them true.** A change to a documented pattern updates its skill in the same change.
5. **Never paste a secret, token, `.env*` value, real name or email into a skill.**
