/**
 * sitemap.xml
 *
 * A hand-kept list: every new indexable page gets an entry. `lastModified` is the date of the last real
 * content change, never build time, so crawlers can trust it.
 */

import type { MetadataRoute } from 'next';
import { siteMetadata } from '@/data/site-metadata';
import { ROUTES } from '@/core/constants';

const STATIC_CONTENT_LASTMOD = new Date('2026-12-08');

export default function sitemap(): MetadataRoute.Sitemap {
  const { siteUrl } = siteMetadata;
  return [
    { url: siteUrl, lastModified: STATIC_CONTENT_LASTMOD, changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}${ROUTES.ABOUT}`, lastModified: STATIC_CONTENT_LASTMOD, changeFrequency: 'monthly', priority: 0.8 },
  ];
}
