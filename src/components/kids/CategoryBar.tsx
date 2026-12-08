/**
 * CategoryBar
 *
 * YouTube-Kids-style category tiles, one per sheet tab: a big bright icon circle with the name under it,
 * scrolling sideways on small screens. The selected tile gets a ring, grows a little and sits on its colour's
 * tint; the others bounce when hovered.
 */

import Link from 'next/link';
import { cx } from '@/core/utils';
import { categoryStyle } from '@/data/category-style';
import { categoryHref } from '@/lib/kids-links';
import type { CategoryDto } from '@/models/catalog.types';

interface CategoryBarProps {
  categories: CategoryDto[];
  /** `null` when nothing is selected (search results). */
  activeSlug: string | null;
  /** Where a tile links; the kids home by default, the portal list in the parent portal. */
  hrefFor?: (slug: string) => string;
}

export function CategoryBar({ categories, activeSlug, hrefFor = categoryHref }: CategoryBarProps) {
  return (
    <nav aria-label="Categories" className="-mx-4 mb-4 overflow-x-auto px-4 pb-3 pt-2">
      <ul className="flex w-max gap-3 sm:gap-5">
        {categories.map((category, index) => {
          const style = categoryStyle(category.name, index);
          const active = category.slug === activeSlug;
          return (
            <li key={category.slug}>
              <Link
                href={hrefFor(category.slug)}
                aria-current={active ? 'page' : undefined}
                className={cx(
                  'kids-bounce flex min-w-20 max-w-28 flex-col 2xl:min-w-28 2xl:max-w-36 items-center gap-2 rounded-[var(--radius-kid)] px-2 pb-2 pt-3 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-ring sm:min-w-24',
                  active && style.soft,
                )}
              >
                <span
                  className={cx(
                    'flex h-14 w-14 items-center justify-center rounded-full shadow-[var(--shadow-chunky)] transition-transform sm:h-16 sm:w-16 2xl:h-20 2xl:w-20',
                    style.badge,
                    active && `scale-110 ring-4 ring-offset-2 ring-offset-surface ${style.ring}`,
                  )}
                  aria-hidden
                >
                  <i className={cx(style.icon, 'text-2xl sm:text-3xl 2xl:text-4xl')} />
                </span>
                <span className="text-center font-display text-sm font-semibold leading-tight text-foreground sm:text-base 2xl:text-lg">
                  {category.name}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
