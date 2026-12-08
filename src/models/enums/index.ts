/**
 * Application Enums
 *
 * Enums and their select options. Values match what the API sends.
 */

export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
}

/** Option shape for PrimeReact dropdowns, radio groups and similar. */
export interface FormSelectItem<T = string> {
  label: string;
  value: T;
  icon?: string;
}

export const USER_ROLE_OPTIONS: FormSelectItem<UserRole>[] = [
  { label: 'Admin', value: UserRole.ADMIN },
  { label: 'User', value: UserRole.USER },
];
