/**
 * Next.js configuration
 *
 * Add remote image hosts to `images.remotePatterns` (and to the CSP `img-src` in `src/proxy.ts`) together.
 */

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    // Video thumbnails (src/lib/youtube.ts); also in the CSP img-src
    remotePatterns: [{ protocol: 'https', hostname: 'i.ytimg.com', pathname: '/vi/**' }],
  },
};

export default nextConfig;
