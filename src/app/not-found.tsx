/**
 * Not Found
 *
 * Rendered for unknown routes and for `notFound()` calls.
 */

import Link from 'next/link';
import { ROUTES } from '@/core/constants';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="text-muted">The page you are looking for doesn&apos;t exist.</p>
      <Link href={ROUTES.HOME} className="font-medium text-primary-dark underline">
        Back to home
      </Link>
    </main>
  );
}
