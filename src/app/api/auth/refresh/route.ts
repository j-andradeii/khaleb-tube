/**
 * POST /api/auth/refresh
 *
 * `apiClient` calls this once after a 401: a still-valid session gets a fresh cookie (sliding expiry); anything
 * else answers 401 with the cookie cleared, and the client signs out.
 */

import { NextResponse, type NextRequest } from 'next/server';
import { serviceUnavailable, unauthorized } from '@/lib/parent-guard.server';
import { issueSession, readSession } from '@/lib/parent-session.server';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const session = await readSession(request);
    if (!session) return unauthorized();
    const response = NextResponse.json({ ok: true });
    await issueSession(response, session.email);
    return response;
  } catch (error) {
    return serviceUnavailable('api/auth/refresh', error);
  }
}
