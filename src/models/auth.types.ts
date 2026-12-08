/**
 * Authentication Types
 *
 * DTOs for sign-in and the signed-in user (`GET self`). Adjust field names to match your API.
 */

import type { ApiResponse } from './api.types';
import type { UserRole } from './enums';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface UserDto {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  photo_url?: string;
}

/** Tokens are set by the API as httpOnly cookies; the body only confirms success. */
export type SignInResponseDto = ApiResponse<{ success: boolean }>;

export type SelfResponseDto = ApiResponse<UserDto>;
