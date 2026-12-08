/**
 * LocalStorage Utilities
 *
 * SSR-safe wrapper: every call is a no-op on the server, and storage errors (quota, private mode) are swallowed
 * so a full or disabled store never breaks a page.
 */

const isBrowser = (): boolean => typeof window !== 'undefined';

export const storage = {
  get: (key: string): string | null => {
    if (!isBrowser()) return null;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  getParsed: <T>(key: string, defaultValue: T | null = null): T | null => {
    const item = storage.get(key);
    if (item === null) return defaultValue;
    try {
      return JSON.parse(item) as T;
    } catch {
      return defaultValue;
    }
  },

  set: (key: string, value: string): void => {
    if (!isBrowser()) return;
    try {
      localStorage.setItem(key, value);
    } catch {
      // Storage full or disabled: the app keeps working without persistence
    }
  },

  setJSON: <T>(key: string, value: T): void => {
    storage.set(key, JSON.stringify(value));
  },

  remove: (key: string): void => {
    if (!isBrowser()) return;
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore: nothing to clean up
    }
  },
};
