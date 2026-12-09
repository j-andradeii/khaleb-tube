/**
 * ParentalButton
 *
 * The "Parental" pill in the kids top bar. A plain link to the parent sign-in; `proxy.ts` sends a parent who is
 * already signed in straight on to the portal. Server Component: no state, so no client island.
 */

import Link from 'next/link';
import { ICON_CONSTANTS, ROUTES } from '@/core/constants';
import { Messages } from '@/core/messages';
import { cx } from '@/core/utils';
import { kidsButton } from './kids-styles';

export function ParentalButton() {
  return (
    <Link href={ROUTES.SIGNIN} className={cx(kidsButton('chip', 'sm'), 'h-11 shrink-0 shadow-none max-sm:px-3')}>
      <i className={ICON_CONSTANTS.USER} aria-hidden />
      {Messages.MESSAGE_PARENTAL}
    </Link>
  );
}
