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

```
SignInClient ─ useSignIn ─ authService.signIn ─ POST auth (API sets httpOnly cookies)
                                             └ getSelf ─ GET self → useUserStore.setUser (persisted profile)
(protected)/<area>/layout ─ AuthGuard ─ store says signed in? else getSelf → else replace(/signin?returnUrl=…)
apiClient 401 ─ POST auth/refresh → retry once → else clearUser + location = /signin
AppShell "Sign out" ─ authService.signOut ─ POST auth/logout → clearUser → location = /signin
proxy.ts ─ ACCESS_TOKEN cookie present? (only when the API shares this app's cookie domain)
```

## The rules

1. **Tokens never touch JS.** The API sets them as httpOnly cookies; `apiClient` sends them with
   `credentials: 'include'`. Don't store, read or log a token. *Why:* XSS can't steal what JS can't read.
2. **The profile is the only auth state in JS**: `useUserStore` (`user`, `isAuthenticated`), persisted under
   `CONST.USER_STORAGE`. It is written only by `authService.getSelf` and cleared by `clearUser`.
3. **Components use `useAuth()`** (`user`, `isAuthenticated`, `hasRole`, `signOut`) and **`useSignIn()`** —
   not the service or store directly.
4. **Every signed-in area's `layout.tsx` wraps its shell in `<AuthGuard>`** (add `roles` to restrict). Hide a
   section by role with `<RoleGuard allowedRoles>`. Role values come from `UserRole` (`models/enums`).
5. **`returnUrl`** is set by the guard and the proxy; sign-in accepts it only when it starts with `/` and not
   `//` (open-redirect guard in `SignInClient.tsx`).
6. **429 on sign-in** keeps `status` and `retryAfter`; the page shows the wait. Other failures carry a message.
7. **Sign-out and expiry use `window.location.href`** so every in-memory cache resets.
8. **API endpoint names** (`auth`, `auth/refresh`, `auth/logout`, `self`) live in `auth.service.ts` and
   `api-client.ts`; change them there only.

## Legacy and drift

None yet.

## Checklist before shipping

- [ ] No token read, stored or logged in JS
- [ ] New signed-in area: `AuthGuard` in its layout, `ROUTES` entry, `PROTECTED_ROUTES` in `proxy.ts`, `robots.ts` disallow
- [ ] Role checks use `UserRole` values via `useAuth().hasRole` / `RoleGuard`
- [ ] Redirect targets from user input are same-origin paths
- [ ] Sign-in flow checked by the owner against the real API (M line)

## Related skills

[`security`](../security/SKILL.md), [`api-client`](../api-client/SKILL.md), [`zustand`](../zustand/SKILL.md), [`routing`](../routing/SKILL.md)
