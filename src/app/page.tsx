/**
 * Home Page
 *
 * The landing page at "/". Server Component: replace the placeholder content with your own sections.
 */

import Link from 'next/link';
import { siteMetadata } from '@/data/site-metadata';
import { ROUTES } from '@/core/constants';

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="text-4xl font-bold tracking-tight">{siteMetadata.name}</h1>
      <p className="text-lg text-muted">{siteMetadata.description}</p>
      <nav className="flex gap-3">
        <Link
          href={ROUTES.SIGNIN}
          className="rounded-lg bg-primary px-4 py-2 font-medium text-on-primary hover:bg-primary-dark"
        >
          Sign in
        </Link>
        <Link href={ROUTES.ABOUT} className="rounded-lg border border-border bg-surface px-4 py-2 font-medium text-foreground">
          About
        </Link>
      </nav>
    </main>
  );
}
