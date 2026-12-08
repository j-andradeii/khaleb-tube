/**
 * Parent Portal — Add videos
 *
 * Search YouTube (or paste a link) and add videos to a chosen category. Server page; the island reads `?c=`
 * with `useSearchParams`, so it sits in Suspense.
 */

import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Spinner } from '@/components/ui/Spinner';
import AddVideosClient from './AddVideosClient';

export const metadata: Metadata = {
  title: 'Add videos',
};

export default function AddVideosPage() {
  return (
    <Suspense fallback={<Spinner center />}>
      <AddVideosClient />
    </Suspense>
  );
}
