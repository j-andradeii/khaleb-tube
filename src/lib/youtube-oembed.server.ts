/**
 * YouTube oEmbed Lookup (server only)
 *
 * Title and channel for a video from YouTube's public oEmbed endpoint (no API key). oEmbed answers 401/403/404
 * for videos that are private, removed or not embeddable: those can't play in the player, so they are
 * reported as unavailable and left out of the catalog. A network or server error is not cached: the video
 * keeps a fallback title and is looked up again on the next catalog build.
 */

import 'server-only';
import { CATALOG } from '@/core/constants';
import { createTtlCache } from '@/lib/ttl-cache';
import { youTubeWatchUrl } from '@/lib/youtube';

const OEMBED_URL = 'https://www.youtube.com/oembed';
const UNAVAILABLE_STATUS = new Set([400, 401, 403, 404]);

export interface VideoMeta {
  title: string;
  channel: string;
}

const FALLBACK_META: VideoMeta = { title: 'Video', channel: '' };

const metaCache = createTtlCache<VideoMeta | null>(CATALOG.OEMBED_CACHE_MS);

const fetchMeta = async (videoId: string): Promise<VideoMeta | null> => {
  const params = new URLSearchParams({ url: youTubeWatchUrl(videoId), format: 'json' });
  const response = await fetch(`${OEMBED_URL}?${params.toString()}`, {
    signal: AbortSignal.timeout(CATALOG.OEMBED_TIMEOUT_MS),
    cache: 'no-store',
  });
  if (UNAVAILABLE_STATUS.has(response.status)) return null;
  // Throwing keeps a transient failure out of the cache (see ttl-cache)
  if (!response.ok) throw new Error(`oEmbed ${response.status}`);

  const body = (await response.json()) as { title?: unknown; author_name?: unknown };
  return {
    title: typeof body.title === 'string' && body.title ? body.title : FALLBACK_META.title,
    channel: typeof body.author_name === 'string' ? body.author_name : FALLBACK_META.channel,
  };
};

/** Video metadata, or `null` when YouTube says the video can't be embedded. */
export const getVideoMeta = async (videoId: string): Promise<VideoMeta | null> => {
  try {
    return await metaCache.get(videoId, () => fetchMeta(videoId));
  } catch {
    return FALLBACK_META;
  }
};
