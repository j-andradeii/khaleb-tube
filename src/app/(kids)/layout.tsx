/**
 * Kids Layout
 *
 * The frame for every page the child uses: the confetti backdrop and rounded kid font, the sticky top bar
 * (logo, search, screen-time timer, Parental sign-in button) and a centred content area that widens on TV displays. Kept in a layout so the timer
 * and search stay mounted across pages.
 */

import '@/styles/kids.css';
import { TopBar } from '@/components/kids/TopBar';

export default function KidsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="kids-backdrop min-h-screen font-kids text-foreground">
      <TopBar />
      <main className="kids-container py-5 sm:py-6">{children}</main>
    </div>
  );
}
