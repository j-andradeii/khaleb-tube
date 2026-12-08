/**
 * Grown-up Checks (server only)
 *
 * The kids-panel passcode (`GrownUpKey!A1`) and the parent portal sign-in (`B1` email, `B2` password).
 * Every comparison hashes both sides to equal length first and uses `timingSafeEqual`, so response time says
 * nothing about how close a guess was. Each check has its own attempt limiter.
 */

import 'server-only';
import { createHash, timingSafeEqual } from 'node:crypto';
import { GROWN_UP_LIMIT } from '@/core/constants';
import { getGrownUpKey, getParentCredentials } from '@/lib/catalog.server';
import { createAttemptLimiter } from '@/lib/rate-limit.server';

export type GrownUpKeyResult = 'match' | 'mismatch' | 'not-set';

const limiterOptions = { maxAttempts: GROWN_UP_LIMIT.MAX_ATTEMPTS, windowMs: GROWN_UP_LIMIT.WINDOW_MS };

export const grownUpAttempts = createAttemptLimiter(limiterOptions);
export const parentSignInAttempts = createAttemptLimiter(limiterOptions);

const digest = (value: string): Buffer => createHash('sha256').update(value.trim()).digest();

const sameSecret = (candidate: string, expected: string): boolean => timingSafeEqual(digest(candidate), digest(expected));

export const checkGrownUpKey = async (candidate: string): Promise<GrownUpKeyResult> => {
  const expected = await getGrownUpKey();
  if (!expected) return 'not-set';
  return sameSecret(candidate, expected) ? 'match' : 'mismatch';
};

export interface ParentSignInCheck {
  result: GrownUpKeyResult;
  /** On a mismatch, which field was wrong: for the server log only, never the response. */
  wrong?: 'email' | 'password' | 'both';
}

/** Email compared case-insensitively; both fields checked even when the first fails (no early exit). */
export const checkParentSignIn = async (email: string, password: string): Promise<ParentSignInCheck> => {
  const expected = await getParentCredentials();
  if (!expected) return { result: 'not-set' };
  const emailOk = sameSecret(email.toLowerCase(), expected.email.toLowerCase());
  const passwordOk = sameSecret(password, expected.password);
  if (emailOk && passwordOk) return { result: 'match' };
  return { result: 'mismatch', wrong: !emailOk && !passwordOk ? 'both' : emailOk ? 'password' : 'email' };
};
