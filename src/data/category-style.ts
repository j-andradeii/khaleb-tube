/**
 * Category Style
 *
 * How a sheet tab looks: a bright colour by position (wrapping) and an icon picked from the tab name. The same
 * palette colours channel avatars, picked from the channel name. Both are data, so a new kind of tab only needs
 * a new rule here. Class strings are written out in full so Tailwind can see them.
 */

import { ICON_CONSTANTS } from '@/core/constants';

export interface PaletteColour {
  /** Bright fill with its icon/letter colour (background + text together). */
  badge: string;
  /** Pale tint with body text, behind the selected tile and the heading. */
  soft: string;
  /** Ring in the bright colour, for the selected tile. */
  ring: string;
}

const PALETTE: readonly PaletteColour[] = [
  { badge: 'bg-cat-1 text-on-cat-1', soft: 'bg-cat-1-soft text-foreground', ring: 'ring-cat-1' },
  { badge: 'bg-cat-2 text-on-cat-2', soft: 'bg-cat-2-soft text-foreground', ring: 'ring-cat-2' },
  { badge: 'bg-cat-3 text-on-cat-3', soft: 'bg-cat-3-soft text-foreground', ring: 'ring-cat-3' },
  { badge: 'bg-cat-4 text-on-cat-4', soft: 'bg-cat-4-soft text-foreground', ring: 'ring-cat-4' },
  { badge: 'bg-cat-5 text-on-cat-5', soft: 'bg-cat-5-soft text-foreground', ring: 'ring-cat-5' },
  { badge: 'bg-cat-6 text-on-cat-6', soft: 'bg-cat-6-soft text-foreground', ring: 'ring-cat-6' },
];

const CATEGORY_ICON_RULES: ReadonlyArray<{ match: RegExp; icon: string }> = [
  { match: /god|jesus|bible|church|worship|pray/i, icon: 'pi pi-heart' },
  { match: /song|music|sing|dance/i, icon: 'pi pi-headphones' },
  { match: /educat|learn|school|science|abc|math|read/i, icon: 'pi pi-book' },
  { match: /sport|ball|soccer|basket|game/i, icon: 'pi pi-trophy' },
  { match: /random|fun|mix|other/i, icon: 'pi pi-star' },
  { match: /cartoon|show|movie/i, icon: 'pi pi-face-smile' },
];

export interface CategoryStyle extends PaletteColour {
  icon: string;
}

export const categoryStyle = (name: string, index: number): CategoryStyle => ({
  ...PALETTE[index % PALETTE.length],
  icon: CATEGORY_ICON_RULES.find((rule) => rule.match.test(name))?.icon ?? ICON_CONSTANTS.VIDEO,
});

/** A stable palette colour for any text (same channel → same avatar colour on every page). */
export const paletteFor = (text: string): PaletteColour => {
  const hash = [...text].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);
  return PALETTE[hash % PALETTE.length];
};
