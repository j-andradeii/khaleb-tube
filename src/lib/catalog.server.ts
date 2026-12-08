/**
 * Catalog Builder (server only)
 *
 * Turns the sheet into the catalog the app shows: every tab except `GrownUpKey` is a category, its column-A
 * YouTube links become videos (non-links skipped, duplicates dropped, unembeddable videos left out).
 * The result is cached for `CATALOG.SHEET_CACHE_MS` so page loads don't each call Google.
 */

import 'server-only';
import { CATALOG } from '@/core/constants';
import { slugify } from '@/core/utils';
import { createTtlCache } from '@/lib/ttl-cache';
import { getCell, getColumnFromTabs, getTabTitles } from '@/lib/google-sheets.server';
import { getVideoMeta } from '@/lib/youtube-oembed.server';
import { parseYouTubeVideoId, youTubeThumbnailUrl } from '@/lib/youtube';
import type { CatalogDto, CategoryDto, VideoDto } from '@/models/catalog.types';

const catalogCache = createTtlCache<CatalogDto>(CATALOG.SHEET_CACHE_MS);
const grownUpKeyCache = createTtlCache<string | null>(CATALOG.SHEET_CACHE_MS);

const isGrownUpTab = (title: string): boolean => title.trim().toLowerCase() === CATALOG.GROWN_UP_TAB.toLowerCase();

/** Unique, URL-safe slugs even when two tabs slugify alike or a tab name has no letters. */
const toSlugs = (titles: string[]): string[] => {
  const seen = new Set<string>();
  return titles.map((title, index) => {
    const base = slugify(title) || `category-${index + 1}`;
    const slug = seen.has(base) ? `${base}-${index + 1}` : base;
    seen.add(slug);
    return slug;
  });
};

const uniqueVideoIds = (cells: string[]): string[] => [
  ...new Set(cells.map(parseYouTubeVideoId).filter((id): id is string => id !== null)),
];

const toVideos = async (cells: string[], categorySlug: string): Promise<VideoDto[]> => {
  const ids = uniqueVideoIds(cells);
  const metas = await Promise.all(ids.map(getVideoMeta));
  return ids.flatMap((id, index) => {
    const meta = metas[index];
    return meta ? [{ id, title: meta.title, channel: meta.channel, thumbnail: youTubeThumbnailUrl(id), categorySlug }] : [];
  });
};

const buildCatalog = async (): Promise<CatalogDto> => {
  const titles = (await getTabTitles()).filter((title) => !isGrownUpTab(title));
  const columns = await getColumnFromTabs(titles, CATALOG.LINK_COLUMN);
  const slugs = toSlugs(titles);

  const categories: CategoryDto[] = await Promise.all(
    titles.map(async (name, index) => ({
      slug: slugs[index],
      name,
      videos: await toVideos(columns[index] ?? [], slugs[index]),
    })),
  );
  return { categories };
};

export const getCatalog = (): Promise<CatalogDto> => catalogCache.get('catalog', buildCatalog);

/** The passcode from `GrownUpKey!A1`, or `null` when the cell is empty. Never sent to the browser. */
export const getGrownUpKey = (): Promise<string | null> =>
  grownUpKeyCache.get('key', () => getCell(CATALOG.GROWN_UP_TAB, CATALOG.GROWN_UP_KEY_CELL));
