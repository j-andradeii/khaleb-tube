/**
 * CategoryHeading
 *
 * The page heading above the grid, on a tint of the category's colour: its icon, its name and how many
 * videos it has, plus optional actions. Search results and the parent portal use it too.
 */

import React from 'react';
import { Messages } from '@/core/messages';
import { cx } from '@/core/utils';
import type { PaletteColour } from '@/data/category-style';

interface CategoryHeadingProps {
  title: string;
  icon: string;
  colour: PaletteColour;
  count: number;
  /** Actions at the end of the band (e.g. the portal's "Add videos"). */
  children?: React.ReactNode;
}

export function CategoryHeading({ title, icon, colour, count, children }: CategoryHeadingProps) {
  return (
    <div className={cx('mb-5 flex flex-wrap items-center gap-3 rounded-[var(--radius-kid)] px-4 py-3', colour.soft)}>
      <span className={cx('flex h-11 w-11 shrink-0 items-center justify-center rounded-full', colour.badge)} aria-hidden>
        <i className={cx(icon, 'text-xl')} />
      </span>
      <h1 className="min-w-0 truncate font-display text-2xl font-semibold sm:text-3xl">{title}</h1>
      <span className="ml-auto shrink-0 rounded-full bg-surface px-3 py-1 text-sm font-bold text-foreground">
        {count} {count === 1 ? Messages.MESSAGE_VIDEO_ONE : Messages.MESSAGE_VIDEO_MANY}
      </span>
      {children}
    </div>
  );
}
