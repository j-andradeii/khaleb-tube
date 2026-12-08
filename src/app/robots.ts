/**
 * robots.txt
 *
 * Keeps crawlers out of route handlers, auth pages and the signed-in area.
 */

import type { MetadataRoute } from 'next';
import { siteMetadata } from '@/data/site-metadata';
import { ROUTES } from '@/core/constants';

const DISALLOW = ['/api/', ROUTES.SIGNIN, `${ROUTES.DASHBOARD}/`];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: DISALLOW }],
    sitemap: `${siteMetadata.siteUrl}/sitemap.xml`,
  };
}
