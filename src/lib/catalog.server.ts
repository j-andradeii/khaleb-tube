/**
 * Catalog Builder (server only)
 *
 * Turns the sheet into the catalog the app shows: every tab except `GrownUpKey` is a category, its column-A
 * YouTube links become videos (non-links skipped, duplicates dropped, unembeddable videos left out).
 * The result is cached for `CATALOG.SHEET_CACHE_MS` so page loads don't each call Google; the parent portal
 * clears it after an edit. Also reads the `GrownUpKey` cells (passcode, parent sign-in), never sent to a browser.
 */

import 'server-only';
import { CATALOG } from '@/core/constants';
import { slugify } from '@/core/utils';
import { createTtlCache } from '@/lib/ttl-cache';
import { getCell, getColumnFromTabs, getRangeColumn, getTabs, type SheetTab } from '@/lib/google-sheets.server';
import { getVideoMeta } from '@/lib/youtube-oembed.server';
import { parseYouTubeVideoId, youTubeThumbnailUrl } from '@/lib/youtube';
import type { CatalogDto, CategoryDto, VideoDto } from '@/models/catalog.types';

export interface ParentCredentials {
  email: string;
  password: string;
}

export interface CategoryTab extends SheetTab {
  slug: string;
}

const catalogCache = createTtlCache<CatalogDto>(CATALOG.SHEET_CACHE_MS);
const grownUpKeyCache = createTtlCache<string | null>(CATALOG.SHEET_CACHE_MS);
const credentialsCache = createTtlCache<ParentCredentials | null>(CATALOG.SHEET_CACHE_MS);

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

/** The category tabs (passcode tab excluded) with the slugs the app uses for them. One source for both. */
export const getCategoryTabs = async (): Promise<CategoryTab[]> => {
  const tabs = (await getTabs()).filter((tab) => !isGrownUpTab(tab.title));
  const slugs = toSlugs(tabs.map((tab) => tab.title));
  return tabs.map((tab, index) => ({ ...tab, slug: slugs[index] }));
};

export const findCategoryTab = async (slug: string): Promise<CategoryTab | null> =>
  (await getCategoryTabs()).find((tab) => tab.slug === slug) ?? null;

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
  const tabs = await getCategoryTabs();
  const columns = await getColumnFromTabs(
    tabs.map((tab) => tab.title),
    CATALOG.LINK_COLUMN,
  );

  const categories: CategoryDto[] = await Promise.all(
    tabs.map(async (tab, index) => ({
      slug: tab.slug,
      name: tab.title,
      videos: await toVideos(columns[index] ?? [], tab.slug),
    })),
  );
  return { categories };
};

export const getCatalog = (): Promise<CatalogDto> => catalogCache.get('catalog', buildCatalog);

/** Called after the portal edits the sheet, so the next request (kids app included) reads it fresh. */
export const invalidateCatalog = (): void => catalogCache.clear();

/** The passcode from `GrownUpKey!A1`, or `null` when the cell is empty. Never sent to the browser. */
export const getGrownUpKey = (): Promise<string | null> =>
  grownUpKeyCache.get('key', () => getCell(CATALOG.GROWN_UP_TAB, CATALOG.GROWN_UP_KEY_CELL));

/** Parent sign-in from `GrownUpKey!B1` (email) and `B2` (password), or `null` when either is empty. */
export const getParentCredentials = (): Promise<ParentCredentials | null> =>
  credentialsCache.get('credentials', async () => {
    const [email = '', password = ''] = await getRangeColumn(CATALOG.GROWN_UP_TAB, CATALOG.PARENT_CREDENTIALS_RANGE);
    return email && password ? { email, password } : null;
  });
