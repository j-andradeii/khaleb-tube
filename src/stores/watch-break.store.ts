/**
 * Watch Break Store
 *
 * Rest breaks for the child: seconds of video actually played, and when the current break ends. After
 * `WATCH_BREAK.WATCH_LIMIT_SECONDS` of playing, a break of `WATCH_BREAK.BREAK_LENGTH_MS` starts.
 * Persisted to localStorage (not sessionStorage) on purpose: a reload, a new tab or a restarted browser must
 * not skip a break. The break end is an absolute time, so the countdown stays right while the app is closed.
 * `skipHydration` keeps the server render and the first client render equal; `useWatchBreak` rehydrates after mount.
 */

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { CONST, WATCH_BREAK } from '@/core/constants';

interface WatchBreakState {
  watchedSeconds: number;
  /** Epoch ms of the last counted second; a gap of a full break length means the child already rested. */
  lastWatchedAt: number | null;
  /** Epoch ms when the running break ends; null when there is no break. */
  breakEndsAt: number | null;
}

interface WatchBreakActions {
  /** Counts one second of playing at `now`, and starts a break when the limit is reached. */
  tickWatch: (now: number) => void;
  /** Ends the break once `now` has passed its end, starting a fresh watch window. */
  endBreakIfDue: (now: number) => void;
}

type WatchBreakStore = WatchBreakState & WatchBreakActions;

const initialState: WatchBreakState = {
  watchedSeconds: 0,
  lastWatchedAt: null,
  breakEndsAt: null,
};

export const useWatchBreakStore = create<WatchBreakStore>()(
  persist(
    (set) => ({
      ...initialState,
      tickWatch: (now) =>
        set((state) => {
          if (state.breakEndsAt !== null) return state;
          const rested = state.lastWatchedAt !== null && now - state.lastWatchedAt >= WATCH_BREAK.BREAK_LENGTH_MS;
          const watchedSeconds = (rested ? 0 : state.watchedSeconds) + 1;
          if (watchedSeconds >= WATCH_BREAK.WATCH_LIMIT_SECONDS) {
            return { ...initialState, breakEndsAt: now + WATCH_BREAK.BREAK_LENGTH_MS };
          }
          return { watchedSeconds, lastWatchedAt: now };
        }),
      endBreakIfDue: (now) =>
        set((state) => (state.breakEndsAt !== null && now >= state.breakEndsAt ? initialState : state)),
    }),
    {
      name: CONST.WATCH_BREAK_STORAGE,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        watchedSeconds: state.watchedSeconds,
        lastWatchedAt: state.lastWatchedAt,
        breakEndsAt: state.breakEndsAt,
      }),
      skipHydration: true,
    },
  ),
);

// Selectors
export const selectBreakEndsAt = (state: WatchBreakStore) => state.breakEndsAt;
