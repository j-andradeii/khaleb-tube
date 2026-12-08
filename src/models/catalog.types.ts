/**
 * Catalog Types
 *
 * What `GET /api/catalog` returns: the sheet's tabs as categories, each with the videos from its column A.
 * Nothing here is secret; the passcode tab never becomes a category.
 */

export interface VideoDto {
  /** The 11-character YouTube video id. */
  id: string;
  title: string;
  channel: string;
  thumbnail: string;
  categorySlug: string;
}

export interface CategoryDto {
  slug: string;
  /** The tab name exactly as written in the sheet. */
  name: string;
  videos: VideoDto[];
}

export interface CatalogDto {
  categories: CategoryDto[];
}

export interface GrownUpVerifyResponse {
  ok: true;
}

/** A YouTube video the parent can add: a catalog video before it has a category. */
export type VideoSearchResultDto = Omit<VideoDto, 'categorySlug'>;

export interface VideoSearchResponse {
  results: VideoSearchResultDto[];
}

export interface AddVideoResponse {
  video: VideoDto;
}
