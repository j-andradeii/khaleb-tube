/**
 * SignInClient
 *
 * The sign-in form: Zod schema + React Hook Form + the `Form*` wrappers, submitted through `useSignIn`.
 * On success it goes to `returnUrl` (same-origin paths only) or the dashboard.
 */

'use client';

import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import { FormInput, FormPassword, useScrollToFirstError } from '@/components/forms';
import { useSignIn } from '@/hooks/mutations';
import { signInSchema, type SignInFormData } from '@/models/schemas/auth.schema';
import { config } from '@/core/config';
import { HTTP_STATUS, ROUTES } from '@/core/constants';
import { Messages } from '@/core/messages';
import type { ApiError } from '@/models/api.types';

// Only same-origin paths: "//evil.com" and absolute URLs would turn returnUrl into an open redirect
const safeReturnUrl = (value: string | null): string =>
  value && value.startsWith('/') && !value.startsWith('//') ? value : ROUTES.DASHBOARD;

const errorMessage = (error: ApiError): string => {
  if (error.status === HTTP_STATUS.TOO_MANY_REQUESTS) {
    return error.retryAfter
      ? `${Messages.MESSAGE_TOO_MANY_ATTEMPTS} (${error.retryAfter}s)`
      : Messages.MESSAGE_TOO_MANY_ATTEMPTS;
  }
  return error.message || Messages.MESSAGE_INVALID_CREDENTIALS;
};

export default function SignInClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const scrollToError = useScrollToFirstError();
  const signIn = useSignIn();

  const methods = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = (data: SignInFormData) => {
    signIn.mutate(data, {
      onSuccess: () => router.replace(safeReturnUrl(searchParams.get('returnUrl'))),
    });
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm rounded-[var(--radius-card)] border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
        <h1 className="mb-1 text-2xl font-semibold text-foreground">Sign in</h1>
        <p className="mb-6 text-sm text-muted">{config.app.name}</p>

        {signIn.error && <Message severity="error" text={errorMessage(signIn.error)} className="mb-4 w-full" />}

        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(onSubmit, scrollToError)} className="flex flex-col gap-4" noValidate>
            <FormInput name="email" label="Email" type="email" autoComplete="email" inputMode="email" showRequired />
            <FormPassword name="password" label="Password" showRequired />
            <Button type="submit" label="Sign in" loading={signIn.isPending} className="w-full" />
          </form>
        </FormProvider>
      </div>
    </main>
  );
}
