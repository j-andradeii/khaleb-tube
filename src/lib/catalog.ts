/**
 * Catalog Helpers
 *
 * Pure lookups over the catalog for the pages: find a video, pick a category, search, and what plays next.
 * Everything here only ever returns videos already in the catalog, which is what keeps the player on the list.
 */

import { CATALOG } from '@/core/constants';
import type { CatalogDto, CategoryDto, VideoDto } from '@/models/catalog.types';

const uniqueById = (videos: VideoDto[]): VideoDto[] => {
  const seen = new Set<string>();
  return videos.filter((video) => !seen.has(video.id) && Boolean(seen.add(video.id)));
};

export const allVideos = (catalog: CatalogDto): VideoDto[] =>
  uniqueById(catalog.categories.flatMap((category) => category.videos));

export const findVideo = (catalog: CatalogDto, videoId: string | null): VideoDto | null =>
  (videoId && allVideos(catalog).find((video) => video.id === videoId)) || null;

/** The category with this slug, else the first one (unknown or missing `?c=`). */
export const pickCategory = (catalog: CatalogDto, slug: string | null): CategoryDto | null =>
  catalog.categories.find((category) => category.slug === slug) ?? catalog.categories[0] ?? null;

export const searchVideos = (catalog: CatalogDto, query: string): VideoDto[] => {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  return allVideos(catalog).filter(
    (video) => video.title.toLowerCase().includes(needle) || video.channel.toLowerCase().includes(needle),
  );
};

/**
 * Videos after this one: the rest of its category first (wrapping round to the start), then the other
 * categories in sheet order. The current video is never included.
 */
export const getUpNext = (catalog: CatalogDto, video: VideoDto, limit: number = CATALOG.UP_NEXT_LIMIT): VideoDto[] => {
  const own = catalog.categories.find((category) => category.slug === video.categorySlug)?.videos ?? [];
  const at = own.findIndex((item) => item.id === video.id);
  const rotated = [...own.slice(at + 1), ...own.slice(0, Math.max(at, 0))];
  const others = catalog.categories.filter((category) => category.slug !== video.categorySlug).flatMap((c) => c.videos);
  return uniqueById([...rotated, ...others])
    .filter((item) => item.id !== video.id)
    .slice(0, limit);
};

/** For each video id, the categories it is in (the portal shows "Added" / "Also in"). */
export const categoriesByVideo = (catalog: CatalogDto): Map<string, CategoryDto[]> => {
  const map = new Map<string, CategoryDto[]>();
  catalog.categories.forEach((category) =>
    category.videos.forEach((video) => map.set(video.id, [...(map.get(video.id) ?? []), category])),
  );
  return map;
};
