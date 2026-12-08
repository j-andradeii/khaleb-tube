/**
 * Utility Functions
 *
 * Small, framework-free helpers.
 */

/** Builds `a=1&b=2`, skipping undefined, null and empty-string values. */
export const buildQueryString = (params: Record<string, unknown>): string => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    search.append(key, String(value));
  });
  return search.toString();
};

/** Joins class names, dropping falsy values. */
export const cx = (...classes: Array<string | false | null | undefined>): string =>
  classes.filter(Boolean).join(' ');

export const truncate = (str: string, length: number, suffix: string = '...'): string =>
  str.length <= length ? str : str.slice(0, length) + suffix;

/** `God Songs!` → `god-songs`: lowercase ASCII words joined by hyphens (empty when nothing is left). */
export const slugify = (value: string): string =>
  value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), max);
