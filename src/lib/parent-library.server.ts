/**
 * Parent Library (server only)
 *
 * Adds and removes videos in the sheet for the parent portal. A video is one row in its category tab with the
 * watch link in column A. Adding appends a row; removing deletes every row in that tab whose link is that
 * video. Both clear the catalog cache so the kids app shows the change on its next load.
 */

import 'server-only';
import { CATALOG, HTTP_STATUS } from '@/core/constants';
import { Messages } from '@/core/messages';
import { findCategoryTab, invalidateCatalog, type CategoryTab } from '@/lib/catalog.server';
import { appendToColumn, deleteRows, getColumnCells } from '@/lib/google-sheets.server';
import { getVideoMeta } from '@/lib/youtube-oembed.server';
import { parseYouTubeVideoId, youTubeThumbnailUrl, youTubeWatchUrl } from '@/lib/youtube';
import type { VideoDto } from '@/models/catalog.types';
import type { LibraryVideoInput } from '@/models/schemas/parent.schema';

/** A refusal the route handler turns into a response as is: a status and a user-facing message. */
export class LibraryError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'LibraryError';
  }
}

const requireTab = async (slug: string): Promise<CategoryTab> => {
  const tab = await findCategoryTab(slug);
  if (!tab) throw new LibraryError(HTTP_STATUS.NOT_FOUND, Messages.MESSAGE_CATEGORY_GONE);
  return tab;
};

/** 0-based row indexes in the tab whose column-A link is this video. Read fresh, never from the cache. */
const rowsWithVideo = async (tab: CategoryTab, videoId: string): Promise<number[]> => {
  const cells = await getColumnCells(tab.title, CATALOG.LINK_COLUMN);
  return cells.flatMap((cell, index) => (parseYouTubeVideoId(cell) === videoId ? [index] : []));
};

export const addVideo = async ({ videoId, categorySlug }: LibraryVideoInput): Promise<VideoDto> => {
  const tab = await requireTab(categorySlug);
  const meta = await getVideoMeta(videoId);
  if (!meta) throw new LibraryError(HTTP_STATUS.UNPROCESSABLE_ENTITY, Messages.MESSAGE_YOUTUBE_UNAVAILABLE);
  if ((await rowsWithVideo(tab, videoId)).length > 0) {
    throw new LibraryError(HTTP_STATUS.CONFLICT, Messages.MESSAGE_ALREADY_IN_CATEGORY);
  }

  await appendToColumn(tab.title, CATALOG.LINK_COLUMN, youTubeWatchUrl(videoId));
  invalidateCatalog();
  return { id: videoId, title: meta.title, channel: meta.channel, thumbnail: youTubeThumbnailUrl(videoId), categorySlug };
};

export const removeVideo = async ({ videoId, categorySlug }: LibraryVideoInput): Promise<void> => {
  const tab = await requireTab(categorySlug);
  const rows = await rowsWithVideo(tab, videoId);
  if (rows.length === 0) throw new LibraryError(HTTP_STATUS.NOT_FOUND, Messages.MESSAGE_VIDEO_NOT_IN_CATEGORY);

  await deleteRows(tab.sheetId, rows);
  invalidateCatalog();
};
