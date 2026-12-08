/**
 * Parent Portal — My videos
 *
 * The signed-in landing page: the sheet's videos by category, with preview and remove. Server page; the island
 * reads `?c=` with `useSearchParams`, so it sits in Suspense.
 */

import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Spinner } from '@/components/ui/Spinner';
import ParentalClient from './ParentalClient';

export const metadata: Metadata = {
  title: 'My videos',
};

export default function ParentalPage() {
  return (
    <Suspense fallback={<Spinner center />}>
      <ParentalClient />
    </Suspense>
  );
}
