/**
 * YouTube oEmbed Lookup (server only)
 *
 * Title and channel for a video from YouTube's public oEmbed endpoint (no API key). oEmbed answers 401/403/404
 * for videos that are private, removed or not embeddable: those are reported as unavailable (`null`). It can
 * give the same answers when YouTube blocks this server, so a refusal is never cached: a block that ends must
 * not hide videos for a day. A network or server error isn't cached either; the video keeps a fallback title.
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

/** YouTube refused the lookup. Thrown, not returned, so the cache drops it (see ttl-cache). */
class VideoRefusedError extends Error {}

export const FALLBACK_META: VideoMeta = { title: 'Video', channel: '' };

const metaCache = createTtlCache<VideoMeta>(CATALOG.OEMBED_CACHE_MS);

const fetchMeta = async (videoId: string): Promise<VideoMeta> => {
  const params = new URLSearchParams({ url: youTubeWatchUrl(videoId), format: 'json' });
  const response = await fetch(`${OEMBED_URL}?${params.toString()}`, {
    signal: AbortSignal.timeout(CATALOG.OEMBED_TIMEOUT_MS),
    cache: 'no-store',
  });
  if (UNAVAILABLE_STATUS.has(response.status)) throw new VideoRefusedError();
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
  } catch (error) {
    return error instanceof VideoRefusedError ? null : FALLBACK_META;
  }
};
