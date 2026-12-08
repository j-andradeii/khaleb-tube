/**
 * Attempt Limiter (server only)
 *
 * Counts failed attempts per client key in a fixed window and blocks the key once it reaches the limit, so a
 * curious kid can't guess the grown-up passcode by trying every number. In memory, per server instance: on
 * serverless hosting each instance keeps its own count, which still slows guessing to a crawl.
 */

import 'server-only';

interface AttemptLimiterOptions {
  maxAttempts: number;
  windowMs: number;
}

export interface AttemptLimiter {
  /** Seconds until the key may try again, or `null` when it isn't blocked. */
  retryAfterSeconds: (key: string) => number | null;
  recordFailure: (key: string) => void;
  reset: (key: string) => void;
}

export const createAttemptLimiter = ({ maxAttempts, windowMs }: AttemptLimiterOptions): AttemptLimiter => {
  const attempts = new Map<string, { count: number; resetAt: number }>();

  const activeEntry = (key: string, now: number) => {
    const entry = attempts.get(key);
    if (entry && entry.resetAt > now) return entry;
    attempts.delete(key);
    return null;
  };

  return {
    retryAfterSeconds: (key) => {
      const now = Date.now();
      const entry = activeEntry(key, now);
      return entry && entry.count >= maxAttempts ? Math.ceil((entry.resetAt - now) / 1000) : null;
    },
    recordFailure: (key) => {
      const now = Date.now();
      const entry = activeEntry(key, now);
      if (entry) entry.count += 1;
      else attempts.set(key, { count: 1, resetAt: now + windowMs });
    },
    reset: (key) => {
      attempts.delete(key);
    },
  };
};
