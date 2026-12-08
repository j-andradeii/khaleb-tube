/**
 * PlayerControls
 *
 * The app's own player controls, drawn over the video: big back-5 / play-pause / forward-5 buttons in the
 * middle (paused, the centre one is the big red YouTube-style play badge), and a bottom bar with a display-only progress bar, the time and fullscreen. There is no seek bar
 * on purpose: the only way to move is ±5 seconds.
 */

import React from 'react';
import { ICON_CONSTANTS, PLAYER } from '@/core/constants';
import { formatDuration } from '@/core/date-utils';
import { cx } from '@/core/utils';

interface PlayerControlsProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  isFullscreen: boolean;
  onTogglePlay: () => void;
  onSkip: (seconds: number) => void;
  onToggleFullscreen: () => void;
}

// No background here: each button sets its own, so the paused play badge's red never fights a second bg class
const ROUND_BUTTON =
  'pointer-events-auto flex items-center justify-center rounded-full text-on-player transition-transform motion-safe:hover:scale-105 focus-visible:outline focus-visible:outline-4 focus-visible:outline-on-player';

export function PlayerControls({
  isPlaying,
  currentTime,
  duration,
  isFullscreen,
  onTogglePlay,
  onSkip,
  onToggleFullscreen,
}: PlayerControlsProps) {
  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <>
      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center gap-4 sm:gap-10">
        <button
          type="button"
          onClick={() => onSkip(-PLAYER.SKIP_SECONDS)}
          aria-label={`Back ${PLAYER.SKIP_SECONDS} seconds`}
          className={cx(ROUND_BUTTON, 'h-12 w-12 flex-col bg-player-scrim sm:h-16 sm:w-16')}
        >
          <i className={cx(ICON_CONSTANTS.BACK, 'text-xl')} aria-hidden />
          <span className="text-xs font-bold" aria-hidden>
            {PLAYER.SKIP_SECONDS}s
          </span>
        </button>
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          className={cx(
            ROUND_BUTTON,
            isPlaying ? 'h-16 w-16 bg-player-scrim sm:h-24 sm:w-24' : 'h-14 w-20 rounded-[1.25rem] bg-brand-bright shadow-[var(--shadow-lift)] sm:h-24 sm:w-32 sm:rounded-[1.75rem]',
          )}
        >
          <i className={cx(isPlaying ? ICON_CONSTANTS.PAUSE : ICON_CONSTANTS.PLAY, 'text-2xl sm:text-4xl')} aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => onSkip(PLAYER.SKIP_SECONDS)}
          aria-label={`Forward ${PLAYER.SKIP_SECONDS} seconds`}
          className={cx(ROUND_BUTTON, 'h-12 w-12 flex-col bg-player-scrim sm:h-16 sm:w-16')}
        >
          <i className={cx(ICON_CONSTANTS.FORWARD, 'text-xl')} aria-hidden />
          <span className="text-xs font-bold" aria-hidden>
            {PLAYER.SKIP_SECONDS}s
          </span>
        </button>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-20 flex items-center gap-3 bg-gradient-to-t from-player-scrim to-transparent px-4 pb-3 pt-8 text-on-player">
        <div
          role="progressbar"
          aria-label="Video progress"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-player-track"
        >
          <div className="h-full rounded-full bg-brand" style={{ width: `${progress}%` }} />
        </div>
        <span className="shrink-0 text-sm font-semibold tabular-nums">
          {formatDuration(currentTime)} / {formatDuration(duration)}
        </span>
        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? 'Exit full screen' : 'Full screen'}
          className={cx(ROUND_BUTTON, 'h-10 w-10 shrink-0 bg-player-scrim')}
        >
          <i className={isFullscreen ? ICON_CONSTANTS.EXIT_FULLSCREEN : ICON_CONSTANTS.FULLSCREEN} aria-hidden />
        </button>
      </div>
    </>
  );
}
