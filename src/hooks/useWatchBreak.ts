/**
 * useWatchBreak
 *
 * Drives the rest breaks: restores the saved watch time and break, counts a second each tick while the video
 * plays and the tab is visible (a hidden tab isn't watching), and ends the break when its time is up.
 * Mount it once, in the player. Returns whether a break is running and how many seconds of it are left.
 */

'use client';

import { useEffect, useRef, useState } from 'react';
import { WATCH_BREAK } from '@/core/constants';
import { selectBreakEndsAt, useWatchBreakStore } from '@/stores/watch-break.store';

export interface WatchBreak {
  onBreak: boolean;
  secondsLeft: number;
}

export const useWatchBreak = (isPlaying: boolean): WatchBreak => {
  const breakEndsAt = useWatchBreakStore(selectBreakEndsAt);
  const [now, setNow] = useState(() => Date.now());
  const isPlayingRef = useRef(isPlaying);

  // Latest value for the interval, which runs for the life of the player
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  });

  useEffect(() => {
    void useWatchBreakStore.persist.rehydrate();
    const interval = window.setInterval(() => {
      const tickAt = Date.now();
      const store = useWatchBreakStore.getState();
      store.endBreakIfDue(tickAt);
      if (isPlayingRef.current && document.visibilityState === 'visible') store.tickWatch(tickAt);
      setNow(tickAt);
    }, WATCH_BREAK.TICK_MS);
    return () => window.clearInterval(interval);
  }, []);

  const msLeft = breakEndsAt === null ? 0 : breakEndsAt - now;
  return { onBreak: msLeft > 0, secondsLeft: Math.max(0, Math.ceil(msLeft / 1000)) };
};
