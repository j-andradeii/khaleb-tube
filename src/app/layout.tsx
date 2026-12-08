/**
 * Root Layout
 *
 * Fonts, the PrimeReact theme, global tokens, the Query provider and the site-wide metadata.
 * Route groups add their own layouts underneath.
 */

import type { Metadata } from 'next';
import { Fredoka, Inter, Nunito } from 'next/font/google';
// globals.css first: its @layer statement fixes the cascade order before PrimeReact declares its layer
import './globals.css';
import 'primereact/resources/themes/lara-light-blue/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';

import { siteMetadata } from '@/data/site-metadata';
import { QueryProvider } from '@/components/providers/QueryProvider';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

// Kids pages: Fredoka for headings and labels, Nunito for text. Declared here (not in the kids layout) so
// PrimeReact dialogs, which portal to <body>, can use them too.
const fredoka = Fredoka({
  subsets: ['latin'],
  variable: '--font-fredoka',
  display: 'swap',
});

const nunito = Nunito({
  subsets: ['latin'],
  variable: '--font-nunito',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: siteMetadata.name,
    template: `%s | ${siteMetadata.name}`,
  },
  description: siteMetadata.description,
  metadataBase: new URL(siteMetadata.siteUrl),
  openGraph: {
    title: siteMetadata.name,
    description: siteMetadata.description,
    url: siteMetadata.siteUrl,
    siteName: siteMetadata.name,
    locale: siteMetadata.locale,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: siteMetadata.name,
    description: siteMetadata.description,
  },
  robots: { index: true, follow: true },
  alternates: { canonical: siteMetadata.siteUrl },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${fredoka.variable} ${nunito.variable}`}>
      <body className="font-sans antialiased">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
