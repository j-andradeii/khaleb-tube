/**
 * Public Layout
 *
 * Wraps marketing and content pages: brings the public surface CSS. Add a shared header/footer here.
 */

import React from 'react';
import '@/styles/public.css';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
