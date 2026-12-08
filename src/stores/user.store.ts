/**
 * User Store
 *
 * The signed-in user's profile, persisted to localStorage for instant hydration on reload.
 * Tokens are never here: the API keeps them in httpOnly cookies that JS cannot read.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { CONST } from '@/core/constants';
import type { UserDto } from '@/models/auth.types';

interface UserState {
  user: UserDto | null;
  isAuthenticated: boolean;
}

interface UserActions {
  setUser: (user: UserDto) => void;
  clearUser: () => void;
}

type UserStore = UserState & UserActions;

const initialState: UserState = {
  user: null,
  isAuthenticated: false,
};

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      ...initialState,
      setUser: (user) => set({ user, isAuthenticated: true }),
      clearUser: () => set(initialState),
    }),
    {
      name: CONST.USER_STORAGE,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    },
  ),
);

// Selectors
export const selectUser = (state: UserStore) => state.user;
export const selectIsAuthenticated = (state: UserStore) => state.isAuthenticated;
export const selectUserRole = (state: UserStore) => state.user?.role;
