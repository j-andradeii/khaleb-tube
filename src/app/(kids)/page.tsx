/**
 * Home Page
 *
 * The kids home at "/": category bar and video grid from the sheet. Server page; the island reads `?c=` and
 * `?q=` with `useSearchParams`, so it sits in Suspense.
 */

import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Spinner } from '@/components/ui/Spinner';
import { siteMetadata } from '@/data/site-metadata';
import HomeClient from './HomeClient';

export const metadata: Metadata = {
  title: { absolute: siteMetadata.name },
  description: siteMetadata.description,
  alternates: { canonical: siteMetadata.siteUrl },
};

export default function HomePage() {
  return (
    <Suspense fallback={<Spinner center />}>
      <HomeClient />
    </Suspense>
  );
}
