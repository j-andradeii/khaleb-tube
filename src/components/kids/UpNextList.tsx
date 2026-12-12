/**
 * UpNextList
 *
 * The watch page's suggestions: only videos from the child's list, in the order they will autoplay.
 */

import { ICON_CONSTANTS } from '@/core/constants';
import { Messages } from '@/core/messages';
import type { VideoDto } from '@/models/catalog.types';
import { VideoCard } from './VideoCard';

interface UpNextListProps {
  videos: VideoDto[];
}

export function UpNextList({ videos }: UpNextListProps) {
  if (videos.length === 0) return null;

  return (
    <aside aria-labelledby="up-next-heading" className="flex min-w-0 flex-col gap-3">
      <h2 id="up-next-heading" className="flex items-center gap-2 font-display text-xl font-semibold text-foreground">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-on-brand" aria-hidden>
          <i className={`${ICON_CONSTANTS.PLAY} text-sm`} />
        </span>
        {Messages.MESSAGE_UP_NEXT}
      </h2>
      <ul className="flex flex-col gap-3">
        {videos.map((video) => (
          <li key={video.id}>
            <VideoCard video={video} layout="row" />
          </li>
        ))}
      </ul>
    </aside>
  );
}
