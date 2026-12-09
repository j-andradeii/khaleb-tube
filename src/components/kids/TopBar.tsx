/**
 * TopBar
 *
 * The sticky kids header, YouTube-style: logo on the left, the search pill in the middle, the sunny
 * screen-time pill and the "Parental" sign-in button on the right. Server Component; only its controls are client islands.
 */

import { BrandLogo } from './BrandLogo';
import { ParentalButton } from './ParentalButton';
import { SearchBox } from './SearchBox';
import { SessionTimer } from './SessionTimer';

export function TopBar() {
  return (
    <header className="sticky top-0 z-40 bg-surface text-foreground shadow-[var(--shadow-chunky)]">
      {/* Phones: logo, timer and Parental button on the first row, the search pill on its own full-width row (kids.css) */}
      <div className="kids-container flex min-h-[4.5rem] flex-wrap items-center gap-x-2 gap-y-3 py-3 sm:flex-nowrap sm:gap-4 sm:py-0">
        <BrandLogo />
        <SearchBox />
        <div className="ml-auto flex items-center gap-2">
          <SessionTimer />
          <ParentalButton />
        </div>
      </div>
    </header>
  );
}
