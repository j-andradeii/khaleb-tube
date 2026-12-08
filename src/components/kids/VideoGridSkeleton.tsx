/**
 * VideoGridSkeleton
 *
 * Gently pulsing placeholder cards in the grid's shape while the list loads, so the page doesn't jump when
 * the videos arrive.
 */

import { Messages } from '@/core/messages';
import { cx } from '@/core/utils';
import { KIDS_STYLES } from './kids-styles';

interface VideoGridSkeletonProps {
  count?: number;
}

export function VideoGridSkeleton({ count = 8 }: VideoGridSkeletonProps) {
  return (
    <div role="status" aria-label={Messages.MESSAGE_LOADING}>
      <ul className={KIDS_STYLES.videoGrid} aria-hidden>
        {Array.from({ length: count }, (_, index) => (
          <li key={index} className={cx(KIDS_STYLES.card, 'flex animate-pulse flex-col gap-3 p-2.5 pb-4')}>
            <span className="block aspect-video rounded-[var(--radius-thumb)] bg-chip" />
            <span className="flex gap-3 px-1.5">
              <span className="h-9 w-9 shrink-0 rounded-full bg-chip" />
              <span className="flex flex-1 flex-col gap-2">
                <span className="h-4 w-4/5 rounded-full bg-chip" />
                <span className="h-3 w-1/2 rounded-full bg-chip" />
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
