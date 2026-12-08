/**
 * Auth Service
 *
 * Parent sign-in, current user and sign-out against this app's `src/app/api/auth/*` route handlers (the sheet's
 * `GrownUpKey!B1/B2`). The handlers set and clear the httpOnly session cookie; this service only keeps the
 * user profile in `useUserStore` (persisted to localStorage).
 */

import { apiClient } from './api-client';
import { useUserStore } from '@/stores/user.store';
import { HTTP_STATUS, ROUTES } from '@/core/constants';
import { Messages } from '@/core/messages';
import type { ApiError } from '@/models/api.types';
import type { LoginCredentials, SelfResponseDto, SignInResponseDto, UserDto } from '@/models/auth.types';

// Route handlers under src/app/api/auth (all start with "auth", so a 401 from them never triggers a refresh)
const AUTH_ENDPOINTS = {
  SIGN_IN: 'auth/signin',
  SELF: 'auth/self',
  SIGN_OUT: 'auth/signout',
} as const;

/** Loads `GET self` into the user store. Returns the user, or null when the session is missing or expired. */
export const getSelf = async (): Promise<UserDto | null> => {
  try {
    const response = await apiClient.get<SelfResponseDto>(AUTH_ENDPOINTS.SELF);
    if (!response?.data) return null;
    useUserStore.getState().setUser(response.data);
    return response.data;
  } catch {
    return null;
  }
};

/**
 * Signs in and stores the returned profile. Throws an `ApiError`: a 401 becomes "Invalid email or password."; others keep
 * their status, `retryAfter` and message.
 */
export const signIn = async (credentials: LoginCredentials): Promise<UserDto> => {
  let response: SignInResponseDto;
  try {
    response = await apiClient.post<SignInResponseDto>(AUTH_ENDPOINTS.SIGN_IN, {
      email: credentials.email.trim(),
      password: credentials.password,
    });
  } catch (error) {
    // Only a 401 means "wrong details". Anything else (429 wait, 503 not set up, a server or network failure)
    // keeps its own message, so a broken server is never mistaken for a typo.
    const apiError = error as ApiError;
    if (apiError?.status === HTTP_STATUS.UNAUTHORIZED) {
      throw { message: Messages.MESSAGE_INVALID_CREDENTIALS, status: apiError.status } satisfies ApiError;
    }
    throw { ...apiError, message: apiError?.message || Messages.MESSAGE_GENERIC_ERROR } satisfies ApiError;
  }

  // The profile comes back with the cookie: no second request that could fail on its own
  if (!response?.data) throw { message: Messages.MESSAGE_GENERIC_ERROR } satisfies ApiError;
  useUserStore.getState().setUser(response.data);
  return response.data;
};

/** Clears the session cookie (best effort), the local profile, then reloads at the sign-in page. */
export const signOut = async (): Promise<void> => {
  try {
    await apiClient.post(AUTH_ENDPOINTS.SIGN_OUT, {});
  } catch {
    // Sign out locally even when the API is unreachable
  }
  useUserStore.getState().clearUser();
  if (typeof window !== 'undefined') window.location.href = ROUTES.SIGNIN;
};

export const hasRole = (roles: readonly string[]): boolean => {
  const role = useUserStore.getState().user?.role;
  return role ? roles.includes(role) : false;
};

export const authService = { getSelf, signIn, signOut, hasRole };
