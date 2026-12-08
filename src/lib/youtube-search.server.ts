/**
 * YouTube Search (server only)
 *
 * What the parent portal searches with. A pasted link (or id) is looked up by itself through oEmbed, which
 * needs no key. Words go to the YouTube Data API v3 `search.list` with the server-only `YOUTUBE_API_KEY`:
 * videos only, strict SafeSearch, embeddable only. Results are cached for `PARENT.SEARCH_CACHE_MS` because
 * each search costs 100 of the 10,000 free daily quota units.
 */

import 'server-only';
import { PARENT } from '@/core/constants';
import { createTtlCache } from '@/lib/ttl-cache';
import { getVideoMeta } from '@/lib/youtube-oembed.server';
import { isYouTubeVideoId, parseYouTubeVideoId, youTubeThumbnailUrl } from '@/lib/youtube';
import type { VideoSearchResultDto } from '@/models/catalog.types';

const SEARCH_URL = 'https://www.googleapis.com/youtube/v3/search';

export class YouTubeSearchConfigError extends Error {
  constructor() {
    super('YOUTUBE_API_KEY is not configured');
    this.name = 'YouTubeSearchConfigError';
  }
}

/** The pasted link points at a video YouTube won't let other sites embed. */
export class YouTubeVideoUnavailableError extends Error {
  constructor() {
    super('Video is not embeddable');
    this.name = 'YouTubeVideoUnavailableError';
  }
}

interface SearchListResponse {
  items?: Array<{ id?: { videoId?: string }; snippet?: { title?: string; channelTitle?: string } }>;
}

const searchCache = createTtlCache<VideoSearchResultDto[]>(PARENT.SEARCH_CACHE_MS);

// search.list returns titles HTML-escaped ("Tom &amp; Jerry"); React escapes again, so decode the few it uses
const HTML_ENTITIES: Record<string, string> = { '&amp;': '&', '&quot;': '"', '&#39;': "'", '&lt;': '<', '&gt;': '>' };
const decodeEntities = (text: string): string => text.replace(/&(amp|quot|#39|lt|gt);/g, (entity) => HTML_ENTITIES[entity]);

const toResult = (id: string, title: string, channel: string): VideoSearchResultDto => ({
  id,
  title,
  channel,
  thumbnail: youTubeThumbnailUrl(id),
});

const searchApi = async (query: string): Promise<VideoSearchResultDto[]> => {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new YouTubeSearchConfigError();

  const params = new URLSearchParams({
    part: 'snippet',
    type: 'video',
    safeSearch: 'strict',
    videoEmbeddable: 'true',
    maxResults: String(PARENT.SEARCH_RESULTS),
    q: query,
    key,
  });
  const response = await fetch(`${SEARCH_URL}?${params.toString()}`, {
    signal: AbortSignal.timeout(PARENT.SEARCH_TIMEOUT_MS),
    cache: 'no-store',
  });
  // Never echo the URL: it carries the key
  if (!response.ok) throw new Error(`YouTube search failed with ${response.status}`);

  const body = (await response.json()) as SearchListResponse;
  return (body.items ?? []).flatMap((item) => {
    const id = item.id?.videoId;
    if (!id || !isYouTubeVideoId(id)) return [];
    return [toResult(id, decodeEntities(item.snippet?.title ?? ''), decodeEntities(item.snippet?.channelTitle ?? ''))];
  });
};

const lookupLink = async (videoId: string): Promise<VideoSearchResultDto[]> => {
  const meta = await getVideoMeta(videoId);
  if (!meta) throw new YouTubeVideoUnavailableError();
  return [toResult(videoId, meta.title, meta.channel)];
};

/** Results for words or a pasted link. Throws `YouTubeSearchConfigError` for words without an API key. */
export const searchYouTube = (query: string): Promise<VideoSearchResultDto[]> => {
  const videoId = parseYouTubeVideoId(query) ?? (isYouTubeVideoId(query) ? query : null);
  if (videoId) return lookupLink(videoId);
  return searchCache.get(query.toLowerCase(), () => searchApi(query));
};
