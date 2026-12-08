/**
 * BrandLogo
 *
 * The app's logo in the top bar: a red rounded play badge (the familiar YouTube shape) and the app name with
 * its last word in red, linking home. The name hides only on the narrowest phones.
 */

import Link from 'next/link';
import { config } from '@/core/config';
import { ICON_CONSTANTS, ROUTES } from '@/core/constants';

const splitName = (name: string): [string, string] => {
  const at = name.lastIndexOf(' ');
  return at > 0 ? [name.slice(0, at), name.slice(at + 1)] : [name, ''];
};

export function BrandLogo() {
  const [first, last] = splitName(config.app.name);

  return (
    <Link href={ROUTES.HOME} className="kids-bounce flex shrink-0 items-center gap-2 rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-ring" aria-label={`${config.app.name} home`}>
      <span className="flex h-9 w-12 items-center justify-center rounded-[0.7rem] bg-brand-bright text-on-brand" aria-hidden>
        <i className={`${ICON_CONSTANTS.PLAY} text-base`} />
      </span>
      <span className="font-display text-xl font-semibold tracking-tight text-foreground max-[359px]:hidden sm:text-2xl" aria-hidden>
        {first}
        {last && <span className="text-brand"> {last}</span>}
      </span>
    </Link>
  );
}
