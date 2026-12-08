/**
 * PortalNav
 *
 * The parent portal's navigation (My videos · Add videos · Kids view) in two shapes from one list:
 * `bar` — pill links in the desktop top bar; `tabs` — a YouTube-app-style bottom tab bar for phones, fixed to
 * the bottom edge (above the iPhone home indicator), with big thumb-sized targets.
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { kidsButton } from '@/components/kids';
import { ICON_CONSTANTS, ROUTES } from '@/core/constants';
import { Messages } from '@/core/messages';
import { cx } from '@/core/utils';

interface PortalNavProps {
  variant: 'bar' | 'tabs';
  className?: string;
}

const NAV_ITEMS = [
  { href: ROUTES.PARENTAL, label: Messages.MESSAGE_NAV_MY_VIDEOS, icon: ICON_CONSTANTS.LIST },
  { href: ROUTES.PARENTAL_ADD, label: Messages.MESSAGE_NAV_ADD_VIDEOS, icon: ICON_CONSTANTS.PLUS },
  { href: ROUTES.HOME, label: Messages.MESSAGE_NAV_KIDS_VIEW, icon: ICON_CONSTANTS.HOME },
] as const;

const LINK_STYLE = {
  bar: (active: boolean) => cx(kidsButton(active ? 'primary' : 'chip', 'sm'), 'shadow-none'),
  tabs: (active: boolean) =>
    cx(
      'flex flex-col items-center gap-1 rounded-2xl py-2 font-display text-sm font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-ring',
      active ? 'text-foreground' : 'text-muted',
    ),
} as const;

export function PortalNav({ variant, className }: PortalNavProps) {
  const pathname = usePathname();

  return (
    <nav aria-label={Messages.MESSAGE_PORTAL_TITLE} className={className}>
      <ul className={variant === 'tabs' ? 'grid grid-cols-3 gap-1 px-2' : 'flex gap-2'}>
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <li key={item.href}>
              <Link href={item.href} aria-current={active ? 'page' : undefined} className={LINK_STYLE[variant](active)}>
                {variant === 'tabs' ? (
                  <span
                    className={cx('flex h-8 w-14 items-center justify-center rounded-full', active ? 'bg-brand text-on-brand' : 'bg-transparent')}
                    aria-hidden
                  >
                    <i className={cx(item.icon, 'text-lg')} />
                  </span>
                ) : (
                  <i className={item.icon} aria-hidden />
                )}
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
