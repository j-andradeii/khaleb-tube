/**
 * Site Metadata
 *
 * Name, description and canonical URL used by the root metadata, page metadata, sitemap and robots.
 */

import { config } from '@/core/config';

export const siteMetadata = {
  name: config.app.name,
  description: 'A safe video corner: only the videos a grown-up picked.',
  siteUrl: config.app.url,
  locale: 'en_US',
  ogImage: '/og-image.png',
} as const;
