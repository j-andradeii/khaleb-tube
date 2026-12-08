/**
 * Form Validation Messages
 *
 * Zod schemas in `src/models/schemas` take their error text from here.
 */

export const FORM_MESSAGES = {
  FIELD_REQUIRED: 'This field is required',
  EMAIL_REQUIRED: 'Email is required',
  EMAIL_INVALID: 'Please enter a valid email address',
  PASSWORD_REQUIRED: 'Password is required',
  PASSWORD_MIN_LENGTH: 'Password must be at least 8 characters',
} as const;
