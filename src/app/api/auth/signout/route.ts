/**
 * POST /api/auth/signout
 *
 * Clears the session cookie. Always succeeds, signed in or not.
 */

import { NextResponse } from 'next/server';
import { clearSession } from '@/lib/parent-session.server';

export const runtime = 'nodejs';

export function POST() {
  const response = NextResponse.json({ ok: true });
  clearSession(response);
  return response;
}
