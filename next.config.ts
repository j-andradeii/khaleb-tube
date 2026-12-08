/**
 * Next.js configuration
 *
 * Add remote image hosts to `images.remotePatterns` (and to the CSP `img-src` in `src/proxy.ts`) together.
 */

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [],
  },
};

export default nextConfig;
