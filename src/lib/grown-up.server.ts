/**
 * Grown-up Passcode Check (server only)
 *
 * Compares a submitted passcode with `GrownUpKey!A1` without leaking timing: both sides are hashed to equal
 * length first, then compared with `timingSafeEqual`.
 */

import 'server-only';
import { createHash, timingSafeEqual } from 'node:crypto';
import { GROWN_UP_LIMIT } from '@/core/constants';
import { getGrownUpKey } from '@/lib/catalog.server';
import { createAttemptLimiter } from '@/lib/rate-limit.server';

export type GrownUpKeyResult = 'match' | 'mismatch' | 'not-set';

export const grownUpAttempts = createAttemptLimiter({
  maxAttempts: GROWN_UP_LIMIT.MAX_ATTEMPTS,
  windowMs: GROWN_UP_LIMIT.WINDOW_MS,
});

const digest = (value: string): Buffer => createHash('sha256').update(value.trim()).digest();

export const checkGrownUpKey = async (candidate: string): Promise<GrownUpKeyResult> => {
  const expected = await getGrownUpKey();
  if (!expected) return 'not-set';
  return timingSafeEqual(digest(candidate), digest(expected)) ? 'match' : 'mismatch';
};
