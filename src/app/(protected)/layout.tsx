/**
 * Protected Layout
 *
 * Parent of every signed-in area. Never indexed. Each area's own layout adds `AuthGuard` + its shell.
 */

import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
