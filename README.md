# khaleb-tube

Blank Next.js 16 App Router starter with a spec-driven AI workflow.

**Stack:** Next.js 16 · React 19 · TypeScript (strict) · Tailwind CSS v4 · PrimeReact 10 · TanStack Query 5 ·
Zustand 5 · React Hook Form 7 + Zod 4 · Playwright · pnpm

## Getting started

```bash
cp .env.example .env.local   # set NEXT_PUBLIC_API_URL to your API
pnpm install
pnpm dev                      # http://localhost:3205
```

**On an iPad, tablet or phone:** join the same Wi-Fi and open the "Network" address `pnpm dev` prints
(`http://<computer-ip>:3205`). If the computer's address changes, restart `pnpm dev`.

| Command | What |
|---|---|
| `pnpm dev` | Dev server on port 3205 |
| `pnpm run lint` | ESLint |
| `pnpm run typecheck` | `tsc --noEmit` |
| `pnpm run build` | Production build |
| `pnpm test:e2e` | Playwright smoke specs (`npx playwright install chromium` once) |

## What's in the box

- **Route groups**: `(public)` (`/about`), `(auth)` (`/signin`), `(protected)` (`/parental` parent portal, behind `AuthGuard`),
  plus `/api/health`, `sitemap.ts`, `robots.ts`, `manifest.ts`.
- **API client** (`src/services/api-client.ts`): `target: 'app' | 'api'`, cookies, `ApiError`, one refresh-and-retry
  on 401, request timeout, global loading count.
- **Auth** (`auth.service.ts`, `useUserStore`, `AuthGuard`, `RoleGuard`, `useAuth`, `useSignIn`): sign-in → `GET self`
  → profile in a persisted store; tokens stay in httpOnly cookies.
- **Forms**: `FormInput` (with a `format` map), `FormPassword`, `FormError`, `useScrollToFirstError`, Zod schemas.
- **Security** (`src/proxy.ts`): CSP, HSTS, frame/sniff/referrer/permissions headers, cookie-based redirects.

### Endpoints the API is expected to have

`POST auth` (sets cookies) · `POST auth/refresh` · `POST auth/logout` · `GET self` → `{ data: UserDto }`.
Rename them in `src/services/auth.service.ts` / `api-client.ts` and the DTOs in `src/models/auth.types.ts`.

## AI spec-driven development (AI-SDD)

- `CLAUDE.md` — the workflow: read skills → plan → write a spec → build → verify → tick the checklist → report.
- `docs/skills/` — one `SKILL.md` per layer (coding style, routing, API client, auth, forms, Zustand, security, UI).
- `docs/specs/` — one `NNN-<slug>/` folder per task with `spec.md` (planned) and `checklist.md` (proven);
  templates in `docs/specs/_templates/`. `001-project-bootstrap` records this starter.
