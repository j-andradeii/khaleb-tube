/**
 * Loading Store
 *
 * Counts in-flight `apiClient` requests so a global indicator can show while any are running.
 */

import { create } from 'zustand';

interface LoadingState {
  activeRequests: number;
}

interface LoadingActions {
  incrementRequests: () => void;
  decrementRequests: () => void;
  reset: () => void;
}

type LoadingStore = LoadingState & LoadingActions;

export const useLoadingStore = create<LoadingStore>((set) => ({
  activeRequests: 0,

  incrementRequests: () => set((state) => ({ activeRequests: state.activeRequests + 1 })),
  // Never below zero: a request that throws before incrementing must not corrupt the count
  decrementRequests: () => set((state) => ({ activeRequests: Math.max(0, state.activeRequests - 1) })),
  reset: () => set({ activeRequests: 0 }),
}));

// Selectors
export const selectIsLoading = (state: LoadingStore) => state.activeRequests > 0;
