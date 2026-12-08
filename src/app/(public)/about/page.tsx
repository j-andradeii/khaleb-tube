/**
 * About Page
 *
 * Example public page: Server Component with complete metadata and no client code. A page with state would
 * render one `<AboutClient />` island from this folder instead.
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import { siteMetadata } from '@/data/site-metadata';
import { ROUTES } from '@/core/constants';

const title = 'About';
const description = `About ${siteMetadata.name}.`;
const url = `${siteMetadata.siteUrl}${ROUTES.ABOUT}`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, siteName: siteMetadata.name, locale: siteMetadata.locale, type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
};

export default function AboutPage() {
  return (
    <main className="public-prose mx-auto max-w-3xl px-4 py-16">
      <h1 className="mb-6 text-3xl font-bold">{title}</h1>
      <p className="text-muted">Replace this with your content.</p>
      <p>
        <Link href={ROUTES.HOME} className="font-medium text-primary-dark underline">
          Back to home
        </Link>
      </p>
    </main>
  );
}
