/**
 * Kids Styles
 *
 * Class strings shared by kids components, so a red pill button looks the same whether it is a PrimeReact
 * `Button` or a `Link`. Tailwind utilities sit above PrimeReact's layer, so these override the blue theme.
 */

export const KIDS_STYLES = {
  /** Big red YouTube pill: background, border and text set together, hover darker, red focus ring. */
  primaryButton:
    'inline-flex items-center justify-center gap-2 rounded-full border-2 border-brand bg-brand px-6 py-3 font-display text-lg font-semibold text-on-brand shadow-[var(--shadow-chunky)] hover:border-brand-dark hover:bg-brand-dark focus-visible:outline-none focus-visible:shadow-[0_0_0_4px_var(--color-brand-ring)]',
  /** Grey YouTube chip (secondary action). */
  chipButton:
    'inline-flex items-center justify-center gap-2 rounded-full border-2 border-chip bg-chip px-6 py-3 font-display text-lg font-semibold text-foreground hover:border-chip-hover hover:bg-chip-hover focus-visible:outline-none focus-visible:shadow-[0_0_0_4px_var(--color-brand-ring)]',
  /** White rounded card that "sits" on the page. */
  card: 'rounded-[var(--radius-kid)] bg-surface text-foreground shadow-[var(--shadow-chunky)]',
  /** The home grid, shared by the real grid and its loading skeleton. */
  videoGrid:
    'grid grid-cols-1 gap-x-5 gap-y-6 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 min-[2400px]:grid-cols-6',
} as const;
