/**
 * Auth Service
 *
 * Sign-in, current user and sign-out against the external API. The API sets and clears the httpOnly
 * session cookies; this service only keeps the user profile in `useUserStore`.
 */

import { apiClient } from './api-client';
import { useUserStore } from '@/stores/user.store';
import { HTTP_STATUS, ROUTES } from '@/core/constants';
import { Messages } from '@/core/messages';
import type { ApiError } from '@/models/api.types';
import type { LoginCredentials, SelfResponseDto, SignInResponseDto, UserDto } from '@/models/auth.types';

/** Loads `GET self` into the user store. Returns the user, or null when the session is missing or expired. */
export const getSelf = async (): Promise<UserDto | null> => {
  try {
    const response = await apiClient.get<SelfResponseDto>('self', { target: 'api' });
    if (!response?.data) return null;
    useUserStore.getState().setUser(response.data);
    return response.data;
  } catch {
    return null;
  }
};

/**
 * Signs in, then loads the user. Throws an `ApiError`: a 429 keeps its status and `retryAfter` so the page
 * can show a countdown; anything else carries a user-facing message.
 */
export const signIn = async (credentials: LoginCredentials): Promise<UserDto> => {
  try {
    await apiClient.post<SignInResponseDto>(
      'auth',
      { email: credentials.email.trim(), password: credentials.password },
      { target: 'api' },
    );
  } catch (error) {
    if ((error as ApiError)?.status === HTTP_STATUS.TOO_MANY_REQUESTS) throw error;
    throw { message: (error as ApiError)?.message || Messages.MESSAGE_INVALID_CREDENTIALS } satisfies ApiError;
  }

  const user = await getSelf();
  if (!user) throw { message: Messages.MESSAGE_GENERIC_ERROR } satisfies ApiError;
  return user;
};

/** Clears the cookies on the API (best effort), the local profile, then reloads at the sign-in page. */
export const signOut = async (): Promise<void> => {
  try {
    await apiClient.post('auth/logout', {}, { target: 'api' });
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
