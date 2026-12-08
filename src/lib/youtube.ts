/**
 * YouTube Helpers
 *
 * Pure helpers shared by the server (reading sheet links) and the browser (thumbnails): turn a pasted
 * YouTube link into its video id, and build thumbnail / watch URLs. Only real YouTube hosts are accepted,
 * so a cell with any other link can never become a playable video.
 */

const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);
const SHORT_HOSTS = new Set(['youtu.be', 'www.youtu.be']);

// Path forms that carry the id as the second segment: /shorts/<id>, /embed/<id>, /live/<id>, /v/<id>
const ID_PATH_PREFIXES = new Set(['shorts', 'embed', 'live', 'v']);

export const isYouTubeVideoId = (value: string): boolean => VIDEO_ID_PATTERN.test(value);

const toUrl = (value: string): URL | null => {
  try {
    return new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    return null;
  }
};

/** The video id in a YouTube link, or `null` for anything else (headers, notes, other sites, playlists). */
export const parseYouTubeVideoId = (raw: string): string | null => {
  const url = toUrl(raw.trim());
  if (!url) return null;

  const host = url.hostname.toLowerCase();
  const [, first = '', second = ''] = url.pathname.split('/');

  if (SHORT_HOSTS.has(host)) return isYouTubeVideoId(first) ? first : null;
  if (!YOUTUBE_HOSTS.has(host)) return null;

  const fromQuery = url.searchParams.get('v');
  if (fromQuery && isYouTubeVideoId(fromQuery)) return fromQuery;
  return ID_PATH_PREFIXES.has(first) && isYouTubeVideoId(second) ? second : null;
};

export const youTubeThumbnailUrl = (videoId: string): string => `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

export const youTubeWatchUrl = (videoId: string): string => `https://www.youtube.com/watch?v=${videoId}`;
