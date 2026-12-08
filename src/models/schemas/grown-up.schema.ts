/**
 * Grown-up Passcode Schema
 *
 * Used by the grown-ups dialog form and re-validated by `POST /api/grown-up/verify`.
 */

import { z } from 'zod';
import { FORM_MESSAGES } from '@/core/form-message';
import { VALIDATION } from '@/core/constants';

export const grownUpKeySchema = z.object({
  key: z
    .string()
    .trim()
    .min(1, FORM_MESSAGES.GROWN_UP_KEY_REQUIRED)
    .max(VALIDATION.GROWN_UP_KEY_MAX_LENGTH, FORM_MESSAGES.GROWN_UP_KEY_TOO_LONG),
});

export type GrownUpKeyFormData = z.infer<typeof grownUpKeySchema>;
