/**
 * Date Utilities
 *
 * Formatting helpers shared by pages and components.
 */

export const formatDate = (date: Date | string | number, locale: string = 'en-US'): string =>
  new Date(date).toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' });

export const formatDateTime = (date: Date | string | number, locale: string = 'en-US'): string =>
  new Date(date).toLocaleString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

/** YYYY-MM-DD in UTC. */
export const formatDateISO = (date: Date | string | number): string => new Date(date).toISOString().split('T')[0];

export const getBrowserTimezone = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** Seconds as `m:ss`, or `h:mm:ss` from one hour, for timers and video times. */
export const formatDuration = (totalSeconds: number): string => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = String(safe % 60).padStart(2, '0');
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}` : `${minutes}:${seconds}`;
};
