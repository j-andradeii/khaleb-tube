---
name: security
description: |
  Security: proxy.ts security headers and CSP, httpOnly session cookies, env keys and NEXT_PUBLIC_*, route
  handler input validation, open redirects, logging, and secrets in code.

  Use when: touching src/proxy.ts, the CSP or headers, core/config.ts, an env key, a route handler in
  src/app/api, a redirect built from user input, file uploads, or adding an external domain (images, iframes,
  fetch, fonts, scripts).

  Keywords: CSP, Content-Security-Policy, connect-src, img-src, HSTS, X-Frame-Options, proxy, env,
  NEXT_PUBLIC, secret, .env.example, route handler, zod, validation, returnUrl, open redirect, XSS, cookie
---

# Security

## The rules

1. **`NEXT_PUBLIC_*` is public.** Every such value ships in the JS bundle: no secrets, no default secrets in
   `core/config.ts`. Server-only secrets are read with `process.env.X` inside route handlers / `src/lib` only.
   *Why:* anything in the bundle is readable by anyone.
2. **New env key** → `.env.example` (placeholder value) + `core/config.ts` (if public) in the same change.
   Never commit a real `.env*`.
3. **A new external domain** goes into the right CSP directive in `proxy.ts` (`img-src`, `connect-src`,
   `frame-src`, `font-src`, `script-src`) and, for images, `next.config.ts` `images.remotePatterns`. Keep
   directives as narrow as possible; `'unsafe-eval'` stays dev-only.
4. **Route handlers validate every input** with the shared Zod schema (`safeParse`, 400 on failure), never trust
   client-side validation, and return generic error messages. Log errors, never request bodies or personal data.
5. **Redirects built from input** (`returnUrl`, `next`) accept same-origin paths only: starts with `/`, not `//`.
6. **Session cookies are httpOnly and set by the API.** JS never reads or stores a token (`authentication`).
7. **No `dangerouslySetInnerHTML`** with user or API content. If unavoidable, sanitize and comment why.
8. **Uploads** check type and size on the server, not just the client.
9. **Server-only env keys in use:** `GOOGLE_SHEETS_CLIENT_EMAIL`, `GOOGLE_SHEETS_PRIVATE_KEY`,
   `GOOGLE_SPREADSHEET_ID` (read only in `src/lib/google-sheets.server.ts`). The grown-up passcode lives in the
   sheet, is compared on the server in constant time (`lib/grown-up.server.ts`), is rate-limited, and is never
   sent to the browser.
10. **YouTube in the CSP** is limited to `script-src https://www.youtube.com` (IFrame API), `frame-src
    https://www.youtube-nocookie.com https://www.youtube.com` and `img-src https://i.ytimg.com`. The player
    iframe gets `pointer-events: none` under a click shield, so the page never hands navigation to YouTube.
11. **Parent session**: httpOnly, SameSite=Lax, Secure-in-production `ACCESS_TOKEN` cookie, HMAC-signed by
    `lib/parent-session.server.ts` (key `PARENT_SESSION_SECRET` or derived from the service-account key).
    Parent writes also require a same-origin `Origin` (`lib/request.server.ts`). Optional server-only keys:
    `YOUTUBE_API_KEY` (portal search; never echo the request URL, it carries the key), `PARENT_SESSION_SECRET`.
    The portal preview uses YouTube's normal embed on purpose: it is grown-ups only, behind the session.
12. **Plain http on the home network must work** (an iPad opening `http://<computer-ip>:3205`): `proxy.ts` sends
    `upgrade-insecure-requests` only when the request came over https, and `next.config.ts` allows the dev
    server's own network addresses (`lib/lan-hosts.ts`) in `allowedDevOrigins`. Never a wildcard there.

## Legacy and drift

None yet.

## Checklist before shipping

- [ ] No secret in a `NEXT_PUBLIC_*` value, a default, a spec, a test or the diff
- [ ] New env keys in `.env.example`
- [ ] New domains in the CSP (and `remotePatterns`)
- [ ] Route handlers `safeParse` input and don't log bodies
- [ ] Redirects from input are same-origin
- [ ] `curl -sI http://localhost:3205/ | grep -i content-security-policy` shows the expected policy (when `proxy.ts` changed)

## Related skills

[`authentication`](../authentication/SKILL.md), [`routing`](../routing/SKILL.md), [`forms`](../forms/SKILL.md)
