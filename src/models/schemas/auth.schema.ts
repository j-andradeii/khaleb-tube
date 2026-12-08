/**
 * Authentication Schemas
 *
 * Zod schemas for auth forms. Form types come from `z.infer`, never re-declared.
 */

import { z } from 'zod';
import { FORM_MESSAGES } from '@/core/form-message';
import { VALIDATION } from '@/core/constants';

export const signInSchema = z.object({
  email: z.string().trim().min(1, FORM_MESSAGES.EMAIL_REQUIRED).email(FORM_MESSAGES.EMAIL_INVALID),
  password: z
    .string()
    .min(1, FORM_MESSAGES.PASSWORD_REQUIRED)
    .min(VALIDATION.PASSWORD_MIN_LENGTH, FORM_MESSAGES.PASSWORD_MIN_LENGTH),
});

export type SignInFormData = z.infer<typeof signInSchema>;
