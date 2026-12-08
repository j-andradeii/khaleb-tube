/**
 * Authentication Schemas
 *
 * Zod schemas for auth forms, shared with `POST /api/auth/signin`. Form types come from `z.infer`, never re-declared.
 */

import { z } from 'zod';
import { FORM_MESSAGES } from '@/core/form-message';
import { VALIDATION } from '@/core/constants';

export const signInSchema = z.object({
  email: z.string().trim().min(1, FORM_MESSAGES.EMAIL_REQUIRED).email(FORM_MESSAGES.EMAIL_INVALID),
  // Sign-in only checks presence: the parent password is whatever is in GrownUpKey!B2, however short.
  // Length rules belong on a "set password" form, not on sign-in.
  password: z.string().min(1, FORM_MESSAGES.PASSWORD_REQUIRED).max(VALIDATION.PASSWORD_MAX_LENGTH),
});

export type SignInFormData = z.infer<typeof signInSchema>;
