/**
 * Kids Links
 *
 * The hrefs the kids pages and the parent portal link to, built in one place from `ROUTES` and `SEARCH_PARAMS`.
 */

import { ROUTES, SEARCH_PARAMS } from '@/core/constants';

const withParam = (path: string, key: string, value: string): string =>
  `${path}?${new URLSearchParams({ [key]: value }).toString()}`;

export const watchHref = (videoId: string): string => withParam(ROUTES.WATCH, SEARCH_PARAMS.VIDEO, videoId);

export const categoryHref = (slug: string): string => withParam(ROUTES.HOME, SEARCH_PARAMS.CATEGORY, slug);

export const searchHref = (query: string): string => withParam(ROUTES.HOME, SEARCH_PARAMS.QUERY, query);

/** Parent portal: one category's list. */
export const portalCategoryHref = (slug: string): string => withParam(ROUTES.PARENTAL, SEARCH_PARAMS.CATEGORY, slug);

/** Parent portal: the add page with this category preselected. */
export const portalAddHref = (slug: string): string => withParam(ROUTES.PARENTAL_ADD, SEARCH_PARAMS.CATEGORY, slug);
