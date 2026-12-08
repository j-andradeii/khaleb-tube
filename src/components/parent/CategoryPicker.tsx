/**
 * CategoryPicker
 *
 * "Save to": one pill per category, as a radio group, in each category's colour. Arrow keys move between
 * pills like native radios. On phones the pills scroll sideways in one row instead of wrapping.
 */

'use client';

import React from 'react';
import { Messages } from '@/core/messages';
import { cx } from '@/core/utils';
import { categoryStyle } from '@/data/category-style';
import type { CategoryDto } from '@/models/catalog.types';

interface CategoryPickerProps {
  categories: CategoryDto[];
  value: string | null;
  onChange: (slug: string) => void;
}

export function CategoryPicker({ categories, value, onChange }: CategoryPickerProps) {
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const at = categories.findIndex((category) => category.slug === value);
    const next = categories[(at + step + categories.length) % categories.length];
    onChange(next.slug);
    (event.currentTarget.querySelector(`[data-slug="${next.slug}"]`) as HTMLButtonElement | null)?.focus();
  };

  return (
    <div className="flex flex-col gap-2">
      <span id="save-to-label" className="font-display text-lg font-semibold">
        {Messages.MESSAGE_SAVE_TO}
      </span>
      <div role="radiogroup" aria-labelledby="save-to-label" onKeyDown={onKeyDown} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
        {categories.map((category, index) => {
          const style = categoryStyle(category.name, index);
          const checked = category.slug === value;
          return (
            <button
              key={category.slug}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              data-slug={category.slug}
              onClick={() => onChange(category.slug)}
              className={cx(
                'flex shrink-0 items-center gap-2 rounded-full border-2 py-1.5 pl-1.5 pr-4 font-display font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-ring',
                checked ? cx(style.soft, 'border-transparent ring-2 ring-offset-1', style.ring) : 'border-chip-hover bg-surface text-foreground',
              )}
            >
              <span className={cx('flex h-8 w-8 items-center justify-center rounded-full', style.badge)} aria-hidden>
                <i className={style.icon} />
              </span>
              {category.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
