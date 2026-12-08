/**
 * Session Timer Store
 *
 * Seconds of screen time in this browser-tab session. Persisted to sessionStorage (not localStorage) on
 * purpose: it survives reloads and page changes in the tab, and starts again in a new tab or browser session.
 * `skipHydration` keeps the server render and the first client render equal (0); `useSessionTimer`
 * rehydrates after mount.
 */

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { CONST } from '@/core/constants';

interface SessionTimerState {
  elapsedSeconds: number;
}

interface SessionTimerActions {
  tick: () => void;
  reset: () => void;
}

type SessionTimerStore = SessionTimerState & SessionTimerActions;

const initialState: SessionTimerState = {
  elapsedSeconds: 0,
};

export const useSessionTimerStore = create<SessionTimerStore>()(
  persist(
    (set) => ({
      ...initialState,
      tick: () => set((state) => ({ elapsedSeconds: state.elapsedSeconds + 1 })),
      reset: () => set(initialState),
    }),
    {
      name: CONST.SESSION_TIMER_STORAGE,
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({ elapsedSeconds: state.elapsedSeconds }),
      skipHydration: true,
    },
  ),
);

// Selectors
export const selectElapsedSeconds = (state: SessionTimerStore) => state.elapsedSeconds;
export const selectResetTimer = (state: SessionTimerStore) => state.reset;
