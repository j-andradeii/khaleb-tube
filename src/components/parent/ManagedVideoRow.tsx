/**
 * ManagedVideoRow
 *
 * One video in the portal's category list: thumbnail (preview), title and channel, and Preview / Remove.
 * Phones: small thumbnail beside the title, two full-width buttons underneath (big thumb targets).
 * From `sm`: one row.
 */

'use client';

import React from 'react';
import { Button } from 'primereact/button';
import { ChannelAvatar, kidsButton, KIDS_STYLES } from '@/components/kids';
import { ICON_CONSTANTS } from '@/core/constants';
import { Messages } from '@/core/messages';
import { cx } from '@/core/utils';
import type { VideoDto } from '@/models/catalog.types';
import { VideoThumbButton } from './VideoThumbButton';

interface ManagedVideoRowProps {
  video: VideoDto;
  removing: boolean;
  onPreview: () => void;
  onRemove: () => void;
}

export function ManagedVideoRow({ video, removing, onPreview, onRemove }: ManagedVideoRowProps) {
  return (
    <div className={cx(KIDS_STYLES.card, 'grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-3 p-3 sm:flex sm:gap-4')}>
      <VideoThumbButton
        thumbnail={video.thumbnail}
        title={video.title}
        onPreview={onPreview}
        sizes="(min-width: 640px) 192px, 100vw"
        className="w-full shrink-0 sm:w-48"
      />
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span className="hidden sm:block">
          <ChannelAvatar name={video.channel || video.title} />
        </span>
        <div className="min-w-0">
          <p className="line-clamp-2 font-display text-base font-medium leading-snug sm:text-lg">{video.title}</p>
          {video.channel && <p className="truncate text-sm font-semibold text-muted">{video.channel}</p>}
        </div>
      </div>
      <div className="col-span-2 grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
        <Button type="button" label={Messages.MESSAGE_PREVIEW} icon={ICON_CONSTANTS.EYE} onClick={onPreview} className={kidsButton('chip', 'sm')} />
        <Button
          type="button"
          label={Messages.MESSAGE_REMOVE}
          icon={ICON_CONSTANTS.TRASH}
          loading={removing}
          onClick={onRemove}
          aria-label={`${Messages.MESSAGE_REMOVE}: ${video.title}`}
          className={kidsButton('primary', 'sm')}
        />
      </div>
    </div>
  );
}
