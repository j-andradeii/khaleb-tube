/**
 * SessionTimer
 *
 * The sunny screen-time pill in the top bar. It is the one place `useSessionTimer` runs, so the counter ticks once
 * per second however many components read it.
 */

'use client';

import React from 'react';
import { ICON_CONSTANTS } from '@/core/constants';
import { formatDuration } from '@/core/date-utils';
import { Messages } from '@/core/messages';
import { useSessionTimer } from '@/hooks/useSessionTimer';

export function SessionTimer() {
  const elapsed = formatDuration(useSessionTimer());

  return (
    <div
      role="timer"
      aria-label={`${Messages.MESSAGE_SCREEN_TIME}: ${elapsed}`}
      title={Messages.MESSAGE_SCREEN_TIME}
      className="flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-sun px-3 font-display text-base sm:gap-2 sm:px-4 sm:text-lg font-semibold tabular-nums text-on-sun shadow-[var(--shadow-chunky)]"
    >
      <i className={`${ICON_CONSTANTS.CLOCK} text-base`} aria-hidden />
      <span data-testid="session-timer">{elapsed}</span>
    </div>
  );
}
