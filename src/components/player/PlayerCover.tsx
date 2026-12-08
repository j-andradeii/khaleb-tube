/**
 * PlayerCover
 *
 * Covers the YouTube iframe whenever the video isn't playing (loading, paused, ended, error). It hides
 * everything YouTube would draw there: the pause overlay, the end screen and its "more videos" suggestions.
 */

import React from 'react';
import Image from 'next/image';

interface PlayerCoverProps {
  thumbnail: string;
  children?: React.ReactNode;
}

export function PlayerCover({ thumbnail, children }: PlayerCoverProps) {
  return (
    <div className="absolute inset-0 z-10 bg-player text-on-player">
      <Image src={thumbnail} alt="" fill sizes="(min-width: 1024px) 800px, 100vw" className="object-cover" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-player-scrim">{children}</div>
    </div>
  );
}
