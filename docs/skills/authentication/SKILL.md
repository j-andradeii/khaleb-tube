---
name: authentication
description: |
  Authentication: sign-in (auth.service.ts signIn → GET self), the persisted useUserStore, AuthGuard and
  RoleGuard, useAuth, useSignIn, session refresh and expiry, sign-out, returnUrl, and the proxy cookie check.

  Use when: touching sign-in, sign-out, guards, roles, the user store, session expiry, GET self, or adding a
  signed-in area.

  Keywords: signIn, signOut, getSelf, self, useUserStore, AuthGuard, RoleGuard, useAuth, useSignIn, roles,
  httpOnly cookie, ACCESS_TOKEN, refresh, returnUrl, 401, 429
---

# Authentication

One account: the parent. The email is in the sheet's `GrownUpKey!B1` and the password in `B2`. This app's own
route handlers (`src/app/api/auth/*`) check them and own the session; there is no external auth API.

```
SignInClient ─ useSignIn ─ authService.signIn ─ POST /api/auth/signin (checks B1/B2, sets httpOnly ACCESS_TOKEN,
                                               returns the profile) → useUserStore.setUser (persisted profile)
(protected)/<area>/layout ─ AuthGuard ─ store says signed in? else getSelf (GET /api/auth/self) → else replace(/signin?returnUrl=…)
apiClient 401 ─ POST /api/auth/refresh (re-issues the cookie) → retry once → else clearUser + location = /signin
AppShell "Sign out" ─ authService.signOut ─ POST /api/auth/signout → clearUser → location = /signin
proxy.ts ─ ACCESS_TOKEN cookie present? (same origin now, so the edge redirect always applies)
/api/parent/* ─ requireParent (lib/parent-guard.server.ts): valid signed cookie, + same Origin for writes
```

The cookie (`lib/parent-session.server.ts`) is `{ email, exp, ver }` + HMAC. `ver` fingerprints the current B2
password, so editing B2 ends every session. Its key is `PARENT_SESSION_SECRET`, or else it is derived from the
service-account key. An invalid session gets a 401 that also clears the cookie, so the proxy's "cookie
present" check can't bounce between `/signin` and `/parental`.

## The rules

1. **Tokens never touch JS.** The API sets them as httpOnly cookies; `apiClient` sends them with
   `credentials: 'include'`. Don't store, read or log a token. *Why:* XSS can't steal what JS can't read.
2. **The profile is the only auth state in JS**: `useUserStore` (`user`, `isAuthenticated`), persisted under
   `CONST.USER_STORAGE`. It is written only by `authService` (the sign-in response, `getSelf`) and cleared by `clearUser`.
3. **Components use `useAuth()`** (`user`, `isAuthenticated`, `hasRole`, `signOut`) and **`useSignIn()`** —
   not the service or store directly.
4. **Every signed-in area's `layout.tsx` wraps its shell in `<AuthGuard>`** (add `roles` to restrict). Hide a
   section by role with `<RoleGuard allowedRoles>`. Role values come from `UserRole` (`models/enums`).
5. **`returnUrl`** is set by the guard and the proxy; sign-in accepts it only when it starts with `/` and not
   `//` (open-redirect guard in `SignInClient.tsx`).
6. **Sign-in errors are never masked**: only a 401 reads "Invalid email or password."; 429 keeps `status` and
   `retryAfter` (the page shows the wait); anything else shows its own message. In development a 503 also
   carries the server's error text (`serviceUnavailable` in `lib/parent-guard.server.ts`).
7. **Sign-out and expiry use `window.location.href`** so every in-memory cache resets.
8. **Endpoint names** (`auth/signin`, `auth/self`, `auth/signout`, `auth/refresh`) live in `auth.service.ts`
   and `api-client.ts`; change them there only. All start with `auth`, so their 401s never trigger a refresh.
9. **Sign-in is rate-limited** (5 wrong tries per client per 5 minutes → 429 + `Retry-After`) and compares
   in constant time (`lib/grown-up.server.ts`). Wrong details answer 401; B1/B2 empty answers 503 with a
   "not set up" message.
10. **Parent route handlers start with `requireParent(request, { write })`** and never trust the client's
    store: the profile in `useUserStore` is for rendering only.

## Legacy and drift

None yet.

## Checklist before shipping

- [ ] No token read, stored or logged in JS
- [ ] New signed-in area: `AuthGuard` in its layout, `ROUTES` entry, `PROTECTED_ROUTES` in `proxy.ts`, `robots.ts` disallow
- [ ] Role checks use `UserRole` values via `useAuth().hasRole` / `RoleGuard`
- [ ] Redirect targets from user input are same-origin paths
- [ ] Sign-in flow checked by the owner against the real sheet (M line)
- [ ] New `/api/parent/*` handler calls `requireParent` (with `{ write: true }` for POST/PUT/PATCH/DELETE)

## Related skills

[`security`](../security/SKILL.md), [`api-client`](../api-client/SKILL.md), [`zustand`](../zustand/SKILL.md), [`routing`](../routing/SKILL.md)
