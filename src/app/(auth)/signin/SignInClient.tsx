/**
 * SignInClient
 *
 * Parent sign-in, in the kids look: Zod schema + React Hook Form + the `Form*` wrappers, submitted through
 * `useSignIn` (checked against `GrownUpKey!B1/B2` on the server). On success it goes to `returnUrl`
 * (same-origin paths only) or the parent portal.
 */

'use client';

import '@/styles/kids.css';
import React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import { FormInput, FormPassword, useScrollToFirstError } from '@/components/forms';
import { useSignIn } from '@/hooks/mutations';
import { signInSchema, type SignInFormData } from '@/models/schemas/auth.schema';
import { BrandLogo, KIDS_STYLES } from '@/components/kids';
import { HTTP_STATUS, ICON_CONSTANTS, ROUTES } from '@/core/constants';
import { cx } from '@/core/utils';
import { Messages } from '@/core/messages';
import type { ApiError } from '@/models/api.types';

// Only same-origin paths: "//evil.com" and absolute URLs would turn returnUrl into an open redirect
const safeReturnUrl = (value: string | null): string =>
  value && value.startsWith('/') && !value.startsWith('//') ? value : ROUTES.PARENTAL;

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
    <main className="kids-backdrop flex min-h-screen flex-col items-center justify-center gap-5 px-4 py-10 font-kids text-foreground">
      <BrandLogo />
      <div className={cx(KIDS_STYLES.card, 'w-full max-w-md p-6 sm:p-8')}>
        <span className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-full bg-sun text-on-sun" aria-hidden>
          <i className={`${ICON_CONSTANTS.LOCK} text-2xl`} />
        </span>
        <h1 className="mb-1 font-display text-3xl font-semibold">{Messages.MESSAGE_PORTAL_SIGNIN}</h1>
        <p className="mb-6 text-muted">{Messages.MESSAGE_PORTAL_SIGNIN_HINT}</p>

        {signIn.error && <Message severity="error" text={errorMessage(signIn.error)} className="mb-4 w-full" />}

        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(onSubmit, scrollToError)} className="flex flex-col gap-4" noValidate>
            <FormInput name="email" label="Email" type="email" autoComplete="email" inputMode="email" showRequired />
            <FormPassword name="password" label="Password" showRequired />
            <Button type="submit" label={Messages.MESSAGE_SIGN_IN} loading={signIn.isPending} className={cx(KIDS_STYLES.primaryButton, 'mt-1 w-full')} />
          </form>
        </FormProvider>
      </div>
      <Link href={ROUTES.HOME} className={KIDS_STYLES.chipButton}>
        <i className={ICON_CONSTANTS.HOME} aria-hidden />
        {Messages.MESSAGE_NAV_KIDS_VIEW}
      </Link>
    </main>
  );
}
