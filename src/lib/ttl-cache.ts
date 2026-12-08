/**
 * TTL Cache
 *
 * A tiny in-memory cache of promises with a time-to-live, for server code that calls slow or rate-limited
 * services (Google Sheets, YouTube oEmbed). Caching the promise means concurrent requests share one call;
 * a rejected promise is dropped at once so an outage is retried on the next request, not after the TTL.
 * Memory is per server instance, which is fine for data that is cheap to fetch again.
 */

export interface TtlCache<V> {
  get: (key: string, load: () => Promise<V>) => Promise<V>;
  clear: () => void;
}

export const createTtlCache = <V>(ttlMs: number): TtlCache<V> => {
  const entries = new Map<string, { value: Promise<V>; expiresAt: number }>();

  return {
    get: (key, load) => {
      const now = Date.now();
      const hit = entries.get(key);
      if (hit && hit.expiresAt > now) return hit.value;

      const value = load();
      entries.set(key, { value, expiresAt: now + ttlMs });
      value.catch(() => {
        if (entries.get(key)?.value === value) entries.delete(key);
      });
      return value;
    },
    clear: () => entries.clear(),
  };
};
