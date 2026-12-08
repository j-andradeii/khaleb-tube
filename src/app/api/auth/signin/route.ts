/**
 * POST /api/auth/signin
 *
 * Parent sign-in: `{ email, password }` against `GrownUpKey!B1` / `B2`. On success sets the httpOnly session
 * cookie (`src/lib/parent-session.server.ts`) and answers `{ data: UserDto }`. Wrong details answer
 * 401 (an `auth*` endpoint, so `apiClient` won't try a refresh); 5 wrong tries per client in 5 minutes answer
 * 429 with `Retry-After`.
 */

import { NextResponse, type NextRequest } from 'next/server';
import { HTTP_STATUS } from '@/core/constants';
import { Messages } from '@/core/messages';
import { checkParentSignIn, parentSignInAttempts } from '@/lib/grown-up.server';
import { jsonError, serviceUnavailable } from '@/lib/parent-guard.server';
import { issueSession, toParentUser } from '@/lib/parent-session.server';
import { clientKey } from '@/lib/request.server';
import { signInSchema } from '@/models/schemas/auth.schema';
import type { SignInResponseDto } from '@/models/auth.types';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const client = clientKey(request);
  const retryAfter = parentSignInAttempts.retryAfterSeconds(client);
  if (retryAfter !== null) {
    return jsonError(HTTP_STATUS.TOO_MANY_REQUESTS, Messages.MESSAGE_TOO_MANY_ATTEMPTS, { 'Retry-After': String(retryAfter) });
  }

  const parsed = signInSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError(HTTP_STATUS.BAD_REQUEST, Messages.MESSAGE_GENERIC_ERROR);

  try {
    const { result, wrong } = await checkParentSignIn(parsed.data.email, parsed.data.password);
    if (result === 'not-set') return jsonError(HTTP_STATUS.SERVICE_UNAVAILABLE, Messages.MESSAGE_PARENT_NOT_SET);
    if (result === 'mismatch') {
      // Which field, never its value: lets the owner tell a typo from a sheet problem in the server log
      console.warn(`[api/auth/signin] rejected: wrong ${wrong}`);
      parentSignInAttempts.recordFailure(client);
      return jsonError(HTTP_STATUS.UNAUTHORIZED, Messages.MESSAGE_INVALID_CREDENTIALS);
    }

    parentSignInAttempts.reset(client);
    const response = NextResponse.json({ data: toParentUser(parsed.data.email), statusCode: HTTP_STATUS.OK } satisfies SignInResponseDto);
    await issueSession(response, parsed.data.email);
    return response;
  } catch (error) {
    return serviceUnavailable('api/auth/signin', error);
  }
}
