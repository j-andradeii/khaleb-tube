/**
 * useAutoHide
 *
 * Visible-then-hidden flag for overlay controls: `reveal()` shows them and restarts the countdown, after
 * `delayMs` of no activity they hide (the YouTube-style "controls fade while watching").
 */

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export const useAutoHide = (delayMs: number) => {
  const [visible, setVisible] = useState(true);
  const timerRef = useRef<number | undefined>(undefined);

  const reveal = useCallback(() => {
    setVisible(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setVisible(false), delayMs);
  }, [delayMs]);

  useEffect(() => {
    timerRef.current = window.setTimeout(() => setVisible(false), delayMs);
    return () => window.clearTimeout(timerRef.current);
  }, [delayMs]);

  return { visible, reveal };
};
