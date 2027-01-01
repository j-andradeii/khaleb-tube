/**
 * Next.js configuration
 *
 * Add remote image hosts to `images.remotePatterns` (and to the CSP `img-src` in `src/proxy.ts`) together.
 */

import type { NextConfig } from 'next';
import { getLanHosts } from './src/lib/lan-hosts';

const nextConfig: NextConfig = {
  // Development only: lets a tablet or phone on the same Wi-Fi use the dev server. Next blocks every host but
  // localhost by default, and a blocked page never starts its JavaScript. Exact addresses, no wildcards.
  allowedDevOrigins: getLanHosts(),
  images: {
    // Video thumbnails (src/lib/youtube.ts); also in the CSP img-src
    remotePatterns: [{ protocol: 'https', hostname: 'i.ytimg.com', pathname: '/vi/**' }],
  },
};

export default nextConfig;
