/**
 * Watch Page
 *
 * `/watch?v=<id>`: plays one video from the list. Server page; the island reads `?v=` with
 * `useSearchParams` (Suspense) and keeps one player across videos because only the query string changes.
 */

import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Spinner } from '@/components/ui/Spinner';
import WatchClient from './WatchClient';

export const metadata: Metadata = {
  title: 'Watch',
  robots: { index: false, follow: false },
};

export default function WatchPage() {
  return (
    <Suspense fallback={<Spinner center />}>
      <WatchClient />
    </Suspense>
  );
}
