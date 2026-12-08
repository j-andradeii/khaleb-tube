/**
 * POST   /api/parent/videos                         { videoId, categorySlug } → adds the video to that tab
 * DELETE /api/parent/videos?videoId=&categorySlug=                           → removes it from that tab
 *
 * Parent-only, same-origin writes to the sheet (`src/lib/parent-library.server.ts`). Refusals keep their status
 * and message (404 unknown category / video, 409 already there, 422 not embeddable).
 */

import { NextResponse, type NextRequest } from 'next/server';
import { HTTP_STATUS } from '@/core/constants';
import { Messages } from '@/core/messages';
import { jsonError, requireParent, serviceUnavailable } from '@/lib/parent-guard.server';
import { addVideo, LibraryError, removeVideo } from '@/lib/parent-library.server';
import { libraryVideoSchema } from '@/models/schemas/parent.schema';
import type { AddVideoResponse } from '@/models/catalog.types';

export const runtime = 'nodejs';

const failure = (where: string, error: unknown) =>
  error instanceof LibraryError ? jsonError(error.status, error.message) : serviceUnavailable(where, error);

export async function POST(request: NextRequest) {
  try {
    const guard = await requireParent(request, { write: true });
    if (guard.error) return guard.error;

    const parsed = libraryVideoSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return jsonError(HTTP_STATUS.BAD_REQUEST, Messages.MESSAGE_GENERIC_ERROR);

    const video = await addVideo(parsed.data);
    return NextResponse.json({ video } satisfies AddVideoResponse, { status: HTTP_STATUS.CREATED });
  } catch (error) {
    return failure('api/parent/videos POST', error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const guard = await requireParent(request, { write: true });
    if (guard.error) return guard.error;

    const { searchParams } = request.nextUrl;
    const parsed = libraryVideoSchema.safeParse({
      videoId: searchParams.get('videoId'),
      categorySlug: searchParams.get('categorySlug'),
    });
    if (!parsed.success) return jsonError(HTTP_STATUS.BAD_REQUEST, Messages.MESSAGE_GENERIC_ERROR);

    await removeVideo(parsed.data);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return failure('api/parent/videos DELETE', error);
  }
}
