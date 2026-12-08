/**
 * Proxy (Next.js 16; formerly middleware.ts)
 *
 * Runs on every page request (not /api or static files): edge redirects, the session-cookie check for
 * protected and auth routes, and the security headers (CSP, HSTS, framing, sniffing, referrer, permissions).
 *
 * The cookie check only sees the API's ACCESS_TOKEN cookie when the API sets it for a domain this app
 * shares (e.g. `.example.com`). On a different domain, leave PROTECTED_ROUTES empty and rely on AuthGuard.
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { CONST, ROUTES } from '@/core/constants';

const PROTECTED_ROUTES: string[] = [ROUTES.PARENTAL];
const AUTH_ROUTES: string[] = [ROUTES.SIGNIN];

/** Instant edge redirects: `{ '/old': '/new' }`. The portal moved from /dashboard to /parental; old links keep working. */
const ROUTE_REDIRECTS: Record<string, string> = {
  '/dashboard': ROUTES.PARENTAL,
  '/dashboard/add': ROUTES.PARENTAL_ADD,
};

const matchesRoute = (path: string, routes: string[]): boolean =>
  routes.some((route) => path === route || path.startsWith(`${route}/`));

const apiOrigin = (() => {
  try {
    return process.env.NEXT_PUBLIC_API_URL ? new URL(process.env.NEXT_PUBLIC_API_URL).origin : '';
  } catch {
    return '';
  }
})();

// 'unsafe-eval' only in development: React's dev tooling needs it, production does not
const isDev = process.env.NODE_ENV === 'development';

// The video player: the IFrame API script (and the widget script it loads) come from www.youtube.com, the
// player iframe from youtube-nocookie.com, thumbnails from i.ytimg.com. Nothing else from YouTube is allowed.
const YOUTUBE_SCRIPT = 'https://www.youtube.com';
const YOUTUBE_FRAMES = 'https://www.youtube-nocookie.com https://www.youtube.com';
const YOUTUBE_IMAGES = 'https://i.ytimg.com';

const CONTENT_SECURITY_POLICY = `
  default-src 'self';
  script-src 'self' 'unsafe-inline' ${YOUTUBE_SCRIPT}${isDev ? " 'unsafe-eval'" : ''};
  style-src 'self' 'unsafe-inline';
  img-src 'self' blob: data: ${YOUTUBE_IMAGES};
  frame-src ${YOUTUBE_FRAMES};
  connect-src 'self'${apiOrigin ? ` ${apiOrigin}` : ''};
  font-src 'self' data:;
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
  ${isDev ? '' : 'upgrade-insecure-requests;'}
`
  .replace(/\s{2,}/g, ' ')
  .trim();

const SECURITY_HEADERS: Record<string, string> = {
  'Content-Security-Policy': CONTENT_SECURITY_POLICY,
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
};

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (ROUTE_REDIRECTS[pathname]) {
    const target = new URL(ROUTE_REDIRECTS[pathname], request.url);
    // Keep the query (e.g. ?c=<category>) so an old link lands on the same view
    target.search = request.nextUrl.search;
    return NextResponse.redirect(target);
  }

  const isAuthenticated = Boolean(request.cookies.get(CONST.ACCESS_TOKEN)?.value);

  if (!isAuthenticated && matchesRoute(pathname, PROTECTED_ROUTES)) {
    const signinUrl = new URL(ROUTES.SIGNIN, request.url);
    signinUrl.searchParams.set('returnUrl', pathname);
    return NextResponse.redirect(signinUrl);
  }

  if (isAuthenticated && matchesRoute(pathname, AUTH_ROUTES)) {
    return NextResponse.redirect(new URL(ROUTES.PARENTAL, request.url));
  }

  const response = NextResponse.next();
  Object.entries(SECURITY_HEADERS).forEach(([name, value]) => response.headers.set(name, value));
  return response;
}

export const config = {
  // Everything except Next internals, static files and route handlers
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|ico|txt|xml)$).*)'],
};
