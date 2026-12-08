/**
 * POST /api/grown-up/verify
 *
 * Checks the grown-up passcode (`{ key }`) against the sheet's `GrownUpKey` tab. A wrong key answers 403, not
 * 401: `apiClient` reads 401 as an expired session and would sign the browser out. After
 * `GROWN_UP_LIMIT.MAX_ATTEMPTS` wrong tries a client gets 429 with `Retry-After`. The key is never returned.
 */

import { NextResponse, type NextRequest } from 'next/server';
import { HTTP_STATUS } from '@/core/constants';
import { Messages } from '@/core/messages';
import { checkGrownUpKey, grownUpAttempts } from '@/lib/grown-up.server';
import { grownUpKeySchema } from '@/models/schemas/grown-up.schema';
import type { GrownUpVerifyResponse } from '@/models/catalog.types';

export const runtime = 'nodejs';

// The first X-Forwarded-For hop is the client on Vercel and most proxies; locally there is none
const clientKey = (request: NextRequest): string =>
  request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';

const fail = (status: number, message: string, headers?: HeadersInit) =>
  NextResponse.json({ message }, { status, headers });

export async function POST(request: NextRequest) {
  const client = clientKey(request);
  const retryAfter = grownUpAttempts.retryAfterSeconds(client);
  if (retryAfter !== null) {
    return fail(HTTP_STATUS.TOO_MANY_REQUESTS, Messages.MESSAGE_GROWN_UP_TOO_MANY, { 'Retry-After': String(retryAfter) });
  }

  const parsed = grownUpKeySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(HTTP_STATUS.BAD_REQUEST, Messages.MESSAGE_GROWN_UP_WRONG_KEY);

  try {
    const result = await checkGrownUpKey(parsed.data.key);
    if (result === 'not-set') return fail(HTTP_STATUS.SERVICE_UNAVAILABLE, Messages.MESSAGE_GROWN_UP_NOT_SET);
    if (result === 'mismatch') {
      grownUpAttempts.recordFailure(client);
      return fail(HTTP_STATUS.FORBIDDEN, Messages.MESSAGE_GROWN_UP_WRONG_KEY);
    }
    grownUpAttempts.reset(client);
    return NextResponse.json({ ok: true } satisfies GrownUpVerifyResponse);
  } catch (error) {
    console.error('[api/grown-up/verify] could not read the passcode:', error instanceof Error ? error.message : 'unknown error');
    return fail(HTTP_STATUS.SERVICE_UNAVAILABLE, Messages.MESSAGE_GENERIC_ERROR);
  }
}
