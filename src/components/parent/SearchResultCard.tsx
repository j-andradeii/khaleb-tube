/**
 * SearchResultCard
 *
 * A YouTube search result in the portal: thumbnail (preview), title, channel, which categories already have
 * it, and "Add" to the chosen category (or "Added" when it is already there). Phones (< 480px): a compact row
 * with a small thumbnail and a full-width button underneath, so a long result list stays scannable.
 */

'use client';

import React from 'react';
import { Button } from 'primereact/button';
import { kidsButton, KIDS_STYLES } from '@/components/kids';
import { ICON_CONSTANTS } from '@/core/constants';
import { Messages } from '@/core/messages';
import { cx } from '@/core/utils';
import type { VideoSearchResultDto } from '@/models/catalog.types';
import { VideoThumbButton } from './VideoThumbButton';

interface SearchResultCardProps {
  video: VideoSearchResultDto;
  /** Already in the category chosen in "Save to". */
  addedHere: boolean;
  /** Names of the other categories that already have it. */
  alsoIn: string[];
  adding: boolean;
  onPreview: () => void;
  onAdd: () => void;
}

export function SearchResultCard({ video, addedHere, alsoIn, adding, onPreview, onAdd }: SearchResultCardProps) {
  return (
    <div
      className={cx(
        KIDS_STYLES.card,
        'grid grid-cols-[7.5rem_minmax(0,1fr)] items-start gap-3 p-3 min-[480px]:flex min-[480px]:h-full min-[480px]:flex-col min-[480px]:items-stretch min-[480px]:p-2.5 min-[480px]:pb-4',
      )}
    >
      <VideoThumbButton
        thumbnail={video.thumbnail}
        title={video.title}
        onPreview={onPreview}
        sizes="(min-width: 1280px) 280px, (min-width: 1024px) 33vw, (min-width: 480px) 50vw, 100vw"
        className="w-full"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 min-[480px]:px-1.5">
        <p className="line-clamp-2 font-display text-base font-medium leading-snug min-[480px]:text-[17px]">{video.title}</p>
        {video.channel && <p className="truncate text-sm font-semibold text-muted">{video.channel}</p>}
        {alsoIn.length > 0 && (
          <p className="mt-1 text-sm text-muted">
            {Messages.MESSAGE_ALSO_IN}: <span className="font-semibold text-foreground">{alsoIn.join(', ')}</span>
          </p>
        )}
      </div>
      <div className="col-span-2 min-[480px]:px-1.5">
        {addedHere ? (
          <span className={cx(kidsButton('done', 'sm'), 'w-full shadow-none')} role="status">
            <i className={ICON_CONSTANTS.CHECK_CIRCLE} aria-hidden />
            {Messages.MESSAGE_ADDED}
          </span>
        ) : (
          <Button
            type="button"
            label={Messages.MESSAGE_ADD}
            icon={ICON_CONSTANTS.PLUS}
            loading={adding}
            onClick={onAdd}
            aria-label={`${Messages.MESSAGE_ADD}: ${video.title}`}
            className={cx(kidsButton('primary', 'sm'), 'w-full')}
          />
        )}
      </div>
    </div>
  );
}
