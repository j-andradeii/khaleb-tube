/**
 * VideoGrid
 *
 * The home grid of big video cards, or a friendly message when the list is empty.
 */

import { ICON_CONSTANTS } from '@/core/constants';
import type { VideoDto } from '@/models/catalog.types';
import { KIDS_STYLES } from './kids-styles';
import { StatusMessage } from './StatusMessage';
import { VideoCard } from './VideoCard';

interface VideoGridProps {
  videos: VideoDto[];
  emptyText: string;
}

export function VideoGrid({ videos, emptyText }: VideoGridProps) {
  if (videos.length === 0) return <StatusMessage icon={ICON_CONSTANTS.VIDEO} title={emptyText} />;

  return (
    <ul className={KIDS_STYLES.videoGrid}>
      {videos.map((video) => (
        <li key={video.id}>
          <VideoCard video={video} />
        </li>
      ))}
    </ul>
  );
}
