/**
 * GET /api/parent/youtube/search?q=
 *
 * Parent-only YouTube search: words search YouTube (needs `YOUTUBE_API_KEY`), a pasted link returns just that
 * video. 503 with a hint when there is no key; 422 when a pasted video can't be embedded.
 */

import { NextResponse, type NextRequest } from 'next/server';
import { HTTP_STATUS } from '@/core/constants';
import { Messages } from '@/core/messages';
import { jsonError, requireParent, serviceUnavailable } from '@/lib/parent-guard.server';
import { searchYouTube, YouTubeSearchConfigError, YouTubeVideoUnavailableError } from '@/lib/youtube-search.server';
import { youTubeSearchSchema } from '@/models/schemas/parent.schema';
import type { VideoSearchResponse } from '@/models/catalog.types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const guard = await requireParent(request);
    if (guard.error) return guard.error;

    const parsed = youTubeSearchSchema.safeParse({ q: request.nextUrl.searchParams.get('q') ?? '' });
    if (!parsed.success) return jsonError(HTTP_STATUS.BAD_REQUEST, Messages.MESSAGE_YOUTUBE_NO_RESULTS);

    const results = await searchYouTube(parsed.data.q);
    return NextResponse.json({ results } satisfies VideoSearchResponse);
  } catch (error) {
    if (error instanceof YouTubeSearchConfigError) return jsonError(HTTP_STATUS.SERVICE_UNAVAILABLE, Messages.MESSAGE_YOUTUBE_KEY_MISSING);
    if (error instanceof YouTubeVideoUnavailableError) return jsonError(HTTP_STATUS.UNPROCESSABLE_ENTITY, Messages.MESSAGE_YOUTUBE_UNAVAILABLE);
    return serviceUnavailable('api/parent/youtube/search', error);
  }
}
