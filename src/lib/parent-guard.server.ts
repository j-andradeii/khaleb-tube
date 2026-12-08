/**
 * Parent Guard (server only)
 *
 * The first step of every `/api/parent/*` handler: a valid session (401 otherwise, with the cookie cleared so
 * the proxy stops treating the browser as signed in) and, for writes, a same-origin request (403).
 */

import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import { HTTP_STATUS } from '@/core/constants';
import { Messages } from '@/core/messages';
import { clearSession, readSession, type ParentSession } from '@/lib/parent-session.server';
import { isSameOrigin } from '@/lib/request.server';

export const jsonError = (status: number, message: string, headers?: HeadersInit) =>
  NextResponse.json({ message }, { status, headers });

/** A 401 that also removes the stale cookie. */
export const unauthorized = (): NextResponse => {
  const response = jsonError(HTTP_STATUS.UNAUTHORIZED, Messages.MESSAGE_SESSION_EXPIRED);
  clearSession(response);
  return response;
};

type GuardResult = { session: ParentSession; error?: never } | { session?: never; error: NextResponse };

export const requireParent = async (request: NextRequest, { write = false } = {}): Promise<GuardResult> => {
  if (write && !isSameOrigin(request)) return { error: jsonError(HTTP_STATUS.FORBIDDEN, Messages.MESSAGE_UNAUTHORIZED) };
  const session = await readSession(request);
  return session ? { session } : { error: unauthorized() };
};

/**
 * Logs the error's message only (never request bodies) and answers with a generic 503. In development the
 * error's message is appended, so the owner sees the cause on the page without digging through logs; a
 * production response never carries it.
 */
export const serviceUnavailable = (where: string, error: unknown, message: string = Messages.MESSAGE_GENERIC_ERROR) => {
  const detail = error instanceof Error ? error.message : 'unknown error';
  console.error(`[${where}]`, detail);
  const shown = process.env.NODE_ENV === 'development' ? `${message} (${where}: ${detail})` : message;
  return jsonError(HTTP_STATUS.SERVICE_UNAVAILABLE, shown);
};
