/**
 * Kids Styles
 *
 * Class strings shared by kids and parent-portal components, so a red pill button looks the same whether it
 * is a PrimeReact `Button` or a `Link`. Tailwind utilities sit above PrimeReact's layer, so these override the
 * blue theme. Buttons are built from one base + a tone + a size (no conflicting utilities in one string).
 */

import { cx } from '@/core/utils';

const BUTTON_BASE =
  'inline-flex items-center justify-center gap-2 rounded-full border-2 font-display font-semibold shadow-[var(--shadow-chunky)] focus-visible:outline-none focus-visible:shadow-[0_0_0_4px_var(--color-brand-ring)] disabled:cursor-not-allowed disabled:opacity-70';

const BUTTON_TONE = {
  /** YouTube red: background, border and text set together, darker on hover. */
  primary: 'border-brand bg-brand text-on-brand hover:border-brand-dark hover:bg-brand-dark',
  /** Grey YouTube chip (secondary action). */
  chip: 'border-chip bg-chip text-foreground hover:border-chip-hover hover:bg-chip-hover',
  /** Done state (e.g. "Added"): green tint with body text. */
  done: 'border-cat-3-soft bg-cat-3-soft text-foreground',
} as const;

const BUTTON_SIZE = {
  lg: 'px-6 py-3 text-lg',
  sm: 'px-4 py-2 text-base',
} as const;

export const kidsButton = (tone: keyof typeof BUTTON_TONE, size: keyof typeof BUTTON_SIZE = 'lg'): string =>
  cx(BUTTON_BASE, BUTTON_TONE[tone], BUTTON_SIZE[size]);

export const KIDS_STYLES = {
  primaryButton: kidsButton('primary'),
  chipButton: kidsButton('chip'),
  /** White rounded card that "sits" on the page. */
  card: 'rounded-[var(--radius-kid)] bg-surface text-foreground shadow-[var(--shadow-chunky)]',
  /** The home grid, shared by the real grid and its loading skeleton. */
  videoGrid:
    'grid grid-cols-1 gap-x-5 gap-y-6 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 min-[2400px]:grid-cols-6',
} as const;
