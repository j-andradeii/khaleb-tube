/**
 * Sign-in Page
 *
 * Server page that renders the sign-in form island. Suspense is required because the island reads
 * `returnUrl` with `useSearchParams`.
 */

import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PageSpinner } from '@/components/ui/Spinner';
import SignInClient from './SignInClient';

export const metadata: Metadata = {
  title: 'Sign in',
};

export default function SignInPage() {
  return (
    <Suspense fallback={<PageSpinner />}>
      <SignInClient />
    </Suspense>
  );
}
