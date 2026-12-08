/**
 * Authentication Types
 *
 * DTOs for parent sign-in and the signed-in user (`POST auth/signin`, `GET auth/self`).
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

/** The session is set as an httpOnly cookie; the body carries the profile so sign-in needs no second request. */
export type SignInResponseDto = ApiResponse<UserDto>;

export type SelfResponseDto = ApiResponse<UserDto>;
