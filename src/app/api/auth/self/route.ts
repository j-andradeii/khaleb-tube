/**
 * GET /api/auth/self
 *
 * The signed-in parent's profile (`{ data: UserDto }`), or 401 with the cookie cleared.
 */

import { NextResponse, type NextRequest } from 'next/server';
import { HTTP_STATUS } from '@/core/constants';
import { serviceUnavailable, unauthorized } from '@/lib/parent-guard.server';
import { readSession, toParentUser } from '@/lib/parent-session.server';
import type { SelfResponseDto } from '@/models/auth.types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await readSession(request);
    if (!session) return unauthorized();
    return NextResponse.json({ data: toParentUser(session.email), statusCode: HTTP_STATUS.OK } satisfies SelfResponseDto);
  } catch (error) {
    return serviceUnavailable('api/auth/self', error);
  }
}
