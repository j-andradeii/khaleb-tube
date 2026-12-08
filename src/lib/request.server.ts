/**
 * Request Helpers (server only)
 *
 * Small facts about an incoming request that several route handlers need.
 */

import 'server-only';
import type { NextRequest } from 'next/server';

/** Rate-limit key: the first X-Forwarded-For hop is the client on Vercel and most proxies; locally there is none. */
export const clientKey = (request: NextRequest): string =>
  request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';

/**
 * True when a state-changing request comes from this app's own pages. The SameSite=Lax cookie already stops
 * cross-site POST/DELETE carrying the session; this is the second lock (browsers always send Origin on them).
 */
export const isSameOrigin = (request: NextRequest): boolean => {
  const origin = request.headers.get('origin');
  return origin !== null && origin === request.nextUrl.origin;
};
