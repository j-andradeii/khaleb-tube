/**
 * VideoCard
 *
 * A video from the list as a chunky white card linking to its watch page. `grid` is the big home card with a
 * channel avatar; `row` is the compact "Up next" item. Hover lifts and tilts the card a little and shows a red
 * YouTube-style play badge. The thumbnail has empty alt text because the title beside it names the video.
 */

import Image from 'next/image';
import Link from 'next/link';
import { ICON_CONSTANTS } from '@/core/constants';
import { cx } from '@/core/utils';
import { watchHref } from '@/lib/kids-links';
import type { VideoDto } from '@/models/catalog.types';
import { ChannelAvatar } from './ChannelAvatar';

interface VideoCardProps {
  video: VideoDto;
  layout?: 'grid' | 'row';
}

const LAYOUT = {
  grid: {
    link: 'flex flex-col gap-3 rounded-[var(--radius-kid)] p-2.5 pb-4 motion-safe:hover:-rotate-1',
    thumb: 'w-full',
    title: 'text-[17px]',
    sizes: '(min-width: 1280px) 280px, (min-width: 1024px) 33vw, (min-width: 480px) 50vw, 100vw',
    avatar: true,
  },
  row: {
    link: 'flex items-start gap-3 rounded-[var(--radius-thumb)] p-2',
    thumb: 'w-36 shrink-0 sm:w-40',
    title: 'text-base',
    sizes: '160px',
    avatar: false,
  },
} as const;

export function VideoCard({ video, layout = 'grid' }: VideoCardProps) {
  const style = LAYOUT[layout];

  return (
    <Link
      href={watchHref(video.id)}
      className={cx(
        'group bg-surface text-foreground shadow-[var(--shadow-chunky)] transition hover:shadow-[var(--shadow-lift)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-ring motion-safe:hover:-translate-y-1',
        style.link,
      )}
    >
      <span className={cx('relative block aspect-video overflow-hidden rounded-[var(--radius-thumb)] bg-player', style.thumb)}>
        <Image src={video.thumbnail} alt="" fill sizes={style.sizes} className="object-cover" />
        <span
          className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
          aria-hidden
        >
          <span className="flex h-10 w-14 items-center justify-center rounded-xl bg-brand-bright text-on-brand shadow-[var(--shadow-lift)]">
            <i className={`${ICON_CONSTANTS.PLAY} text-lg`} />
          </span>
        </span>
      </span>
      <span className={cx('flex min-w-0 gap-3', style.avatar && 'px-1.5')}>
        {style.avatar && <ChannelAvatar name={video.channel || video.title} />}
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className={cx('line-clamp-2 font-display font-medium leading-snug', style.title)}>{video.title}</span>
          {video.channel && <span className="truncate text-sm font-semibold text-muted">{video.channel}</span>}
        </span>
      </span>
    </Link>
  );
}
