/**
 * GrownUpUnlockForm
 *
 * Passcode form inside the grown-ups dialog. The check happens on the server (`useVerifyGrownUpKey`); the
 * passcode is never known to the browser. Autocomplete is off so the browser doesn't fill it in for the kid.
 */

'use client';

import React from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import { FormPassword, useScrollToFirstError } from '@/components/forms';
import { useVerifyGrownUpKey } from '@/hooks/mutations';
import { grownUpKeySchema, type GrownUpKeyFormData } from '@/models/schemas/grown-up.schema';
import { HTTP_STATUS } from '@/core/constants';
import { Messages } from '@/core/messages';
import type { ApiError } from '@/models/api.types';
import { KIDS_STYLES } from './kids-styles';

interface GrownUpUnlockFormProps {
  onUnlocked: () => void;
}

const errorMessage = (error: ApiError): string => {
  if (error.status === HTTP_STATUS.TOO_MANY_REQUESTS && error.retryAfter) {
    return `${Messages.MESSAGE_GROWN_UP_TOO_MANY} (${error.retryAfter}s)`;
  }
  return error.message || Messages.MESSAGE_GENERIC_ERROR;
};

export function GrownUpUnlockForm({ onUnlocked }: GrownUpUnlockFormProps) {
  const verify = useVerifyGrownUpKey();
  const scrollToError = useScrollToFirstError();
  const methods = useForm<GrownUpKeyFormData>({
    resolver: zodResolver(grownUpKeySchema),
    defaultValues: { key: '' },
  });

  const onSubmit = (data: GrownUpKeyFormData) => verify.mutate(data, { onSuccess: onUnlocked });

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">{Messages.MESSAGE_GROWN_UP_PROMPT}</p>
      {verify.error && <Message severity="error" text={errorMessage(verify.error)} className="w-full" />}
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit, scrollToError)} className="flex flex-col gap-4" noValidate>
          <FormPassword name="key" label="Passcode" autoComplete="off" showRequired />
          <Button type="submit" label={Messages.MESSAGE_GROWN_UP_UNLOCK} loading={verify.isPending} className={`${KIDS_STYLES.primaryButton} w-full`} />
        </form>
      </FormProvider>
    </div>
  );
}
