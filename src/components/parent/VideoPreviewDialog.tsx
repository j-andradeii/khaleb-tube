/**
 * VideoPreviewDialog
 *
 * Lets the parent watch a video before adding or removing it. Unlike the kids player this is YouTube's normal
 * embed (its own controls, privacy-enhanced host): grown-ups are allowed to click through.
 */

'use client';

import React from 'react';
import { Dialog } from 'primereact/dialog';
import type { VideoSearchResultDto } from '@/models/catalog.types';

interface VideoPreviewDialogProps {
  video: VideoSearchResultDto | null;
  onHide: () => void;
}

const embedUrl = (videoId: string): string => `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&autoplay=1`;

export function VideoPreviewDialog({ video, onHide }: VideoPreviewDialogProps) {
  return (
    <Dialog
      header={video?.title}
      visible={video !== null}
      onHide={onHide}
      dismissableMask
      className="w-[min(56rem,94vw)] font-kids"
      headerClassName="font-display text-xl"
    >
      {video && (
        <div className="flex flex-col gap-3">
          <div className="aspect-video w-full overflow-hidden rounded-[var(--radius-thumb)] bg-player">
            <iframe
              src={embedUrl(video.id)}
              title={video.title}
              className="h-full w-full"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          </div>
          {video.channel && <p className="font-semibold text-muted">{video.channel}</p>}
        </div>
      )}
    </Dialog>
  );
}
