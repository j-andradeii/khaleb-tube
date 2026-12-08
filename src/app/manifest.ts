/**
 * Web App Manifest
 */

import type { MetadataRoute } from 'next';
import { siteMetadata } from '@/data/site-metadata';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteMetadata.name,
    short_name: siteMetadata.name,
    description: siteMetadata.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#f8fafc',
    theme_color: '#3b82f6',
  };
}
