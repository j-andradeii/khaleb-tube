/**
 * BreakCover
 *
 * What the player shows during a rest break: the video's thumbnail under the dark scrim, a sunny clock badge,
 * "Time for a break!" and a big `m:ss` countdown. It sits inside the player frame, so it covers the video in
 * full screen too. The player hides its controls and ignores clicks and keys while it shows.
 */

import React from 'react';
import { ICON_CONSTANTS } from '@/core/constants';
import { formatDuration } from '@/core/date-utils';
import { Messages } from '@/core/messages';
import { cx } from '@/core/utils';
import { PlayerCover } from './PlayerCover';

interface BreakCoverProps {
  thumbnail: string;
  secondsLeft: number;
}

export function BreakCover({ thumbnail, secondsLeft }: BreakCoverProps) {
  const left = formatDuration(secondsLeft);

  return (
    <PlayerCover thumbnail={thumbnail}>
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sun text-on-sun shadow-[var(--shadow-chunky)] min-[480px]:h-12 min-[480px]:w-12 sm:h-16 sm:w-16">
        <i className={cx(ICON_CONSTANTS.CLOCK, 'text-lg sm:text-3xl')} aria-hidden />
      </span>
      <h2 className="px-6 text-center font-display text-xl font-semibold sm:text-3xl">{Messages.MESSAGE_BREAK_TITLE}</h2>
      {/* Phones: the inline player is too short for this line; the title and countdown say enough */}
      <p className="hidden px-6 text-center text-sm font-semibold min-[480px]:block sm:text-lg">{Messages.MESSAGE_BREAK_TEXT}</p>
      <p
        role="timer"
        aria-label={`${Messages.MESSAGE_BREAK_TIMER}: ${left}`}
        data-testid="break-timer"
        className="font-display text-3xl font-semibold tabular-nums min-[480px]:text-4xl sm:text-6xl"
      >
        {left}
      </p>
    </PlayerCover>
  );
}
