/**
 * ChannelAvatar
 *
 * The round coloured initial beside a video title, like a YouTube channel picture. The colour comes from the
 * channel name, so a channel looks the same everywhere. Decorative: the channel name is written next to it.
 */

import { cx } from '@/core/utils';
import { paletteFor } from '@/data/category-style';

interface ChannelAvatarProps {
  name: string;
}

export function ChannelAvatar({ name }: ChannelAvatarProps) {
  return (
    <span
      className={cx('flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-base font-semibold uppercase', paletteFor(name).badge)}
      aria-hidden
    >
      {name.trim().charAt(0) || '?'}
    </span>
  );
}
