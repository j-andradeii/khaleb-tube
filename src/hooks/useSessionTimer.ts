/**
 * useSessionTimer
 *
 * Restores the session's screen time and adds a second every tick while the page is visible (a hidden tab
 * isn't screen time). Mount it once, in the top bar; other readers use the store's selectors.
 */

'use client';

import { useEffect } from 'react';
import { SESSION_TIMER } from '@/core/constants';
import { selectElapsedSeconds, useSessionTimerStore } from '@/stores/session-timer.store';

export const useSessionTimer = (): number => {
  const elapsedSeconds = useSessionTimerStore(selectElapsedSeconds);

  useEffect(() => {
    void useSessionTimerStore.persist.rehydrate();
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') useSessionTimerStore.getState().tick();
    }, SESSION_TIMER.TICK_MS);
    return () => window.clearInterval(interval);
  }, []);

  return elapsedSeconds;
};
