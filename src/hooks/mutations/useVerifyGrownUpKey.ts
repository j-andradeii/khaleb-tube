/**
 * useVerifyGrownUpKey
 *
 * Checks the grown-up passcode with `POST /api/grown-up/verify`. It changes no server data, so there is no
 * query to invalidate; the dialog keeps the unlocked state locally.
 */

'use client';

import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/services/api-client';
import type { ApiError } from '@/models/api.types';
import type { GrownUpVerifyResponse } from '@/models/catalog.types';
import type { GrownUpKeyFormData } from '@/models/schemas/grown-up.schema';

export const useVerifyGrownUpKey = () =>
  useMutation<GrownUpVerifyResponse, ApiError, GrownUpKeyFormData>({
    mutationFn: (body) => apiClient.post<GrownUpVerifyResponse>('grown-up/verify', body),
  });
