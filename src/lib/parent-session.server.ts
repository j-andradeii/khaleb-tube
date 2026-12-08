/**
 * Parent Session (server only)
 *
 * The parent portal's session: an httpOnly `ACCESS_TOKEN` cookie holding `{ email, exp, ver }` plus an HMAC
 * signature. JS in the browser can't read it (the profile it needs lives in `useUserStore`); the proxy only
 * checks that it exists, and every parent route handler checks it here.
 * `ver` is a hash of the current B2 password, so changing the password in the sheet ends every session.
 * The signing key is `PARENT_SESSION_SECRET`, or else a hash of the service-account key under a fixed label
 * (already secret, already on the server), so the portal works without a new env key.
 */

import 'server-only';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import type { NextRequest, NextResponse } from 'next/server';
import { CONST, PARENT } from '@/core/constants';
import { getParentCredentials } from '@/lib/catalog.server';
import { SheetsConfigError } from '@/lib/google-sheets.server';
import { UserRole } from '@/models/enums';
import type { UserDto } from '@/models/auth.types';

interface SessionPayload {
  email: string;
  /** Expiry, seconds since the epoch. */
  exp: number;
  ver: string;
}

export interface ParentSession {
  email: string;
}

const signingKey = (): string => {
  const explicit = process.env.PARENT_SESSION_SECRET;
  if (explicit) return explicit;
  const serviceKey = process.env.GOOGLE_SHEETS_PRIVATE_KEY;
  if (!serviceKey) throw new SheetsConfigError();
  return createHash('sha256').update('khaleb-tube/parent-session/v1').update(serviceKey).digest('hex');
};

const sign = (body: string): string => createHmac('sha256', signingKey()).update(body).digest('base64url');

/** Short fingerprint of the password; never the password itself. */
const passwordVersion = (password: string): string => createHash('sha256').update(password).digest('base64url').slice(0, 16);

const encode = (payload: SessionPayload): string => {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${body}.${sign(body)}`;
};

const decode = (token: string): SessionPayload | null => {
  const [body, signature] = token.split('.');
  if (!body || !signature) return null;
  const expected = Buffer.from(sign(body));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString()) as Partial<SessionPayload>;
    if (typeof payload.email !== 'string' || typeof payload.exp !== 'number' || typeof payload.ver !== 'string') return null;
    return payload.exp > Date.now() / 1000 ? (payload as SessionPayload) : null;
  } catch {
    return null;
  }
};

const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge,
});

/** Sets a fresh session cookie for the parent with the current password version. */
export const issueSession = async (response: NextResponse, email: string): Promise<void> => {
  const credentials = await getParentCredentials();
  if (!credentials) throw new Error('Parent credentials are not set');
  const token = encode({
    email,
    exp: Math.floor(Date.now() / 1000) + PARENT.SESSION_TTL_SECONDS,
    ver: passwordVersion(credentials.password),
  });
  response.cookies.set(CONST.ACCESS_TOKEN, token, cookieOptions(PARENT.SESSION_TTL_SECONDS));
};

export const clearSession = (response: NextResponse): void => {
  response.cookies.set(CONST.ACCESS_TOKEN, '', cookieOptions(0));
};

/** The signed-in parent, or `null` when the cookie is missing, forged, expired, or from an old password. */
export const readSession = async (request: NextRequest): Promise<ParentSession | null> => {
  const token = request.cookies.get(CONST.ACCESS_TOKEN)?.value;
  const payload = token ? decode(token) : null;
  if (!payload) return null;
  const credentials = await getParentCredentials();
  if (!credentials) return null;
  const sameEmail = payload.email.toLowerCase() === credentials.email.toLowerCase();
  return sameEmail && payload.ver === passwordVersion(credentials.password) ? { email: credentials.email } : null;
};

/** The profile `GET auth/self` returns; there is one parent account, so it is built from the email. */
export const toParentUser = (email: string): UserDto => ({
  id: 'parent',
  email,
  first_name: 'Grown-up',
  last_name: '',
  role: UserRole.ADMIN,
});
