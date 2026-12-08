/**
 * FormPassword
 *
 * PrimeReact `Password` (with show/hide toggle, no strength meter) bound to React Hook Form by `name`.
 */

'use client';

import React, { useId } from 'react';
import { Password } from 'primereact/password';
import { Controller, useFormContext } from 'react-hook-form';
import { cx } from '@/core/utils';
import { FormError } from './FormError';

interface FormPasswordProps {
  name: string;
  label?: string;
  placeholder?: string;
  showRequired?: boolean;
  // 'off' for codes a browser must not remember (the grown-up passcode on a kid's device)
  autoComplete?: 'current-password' | 'new-password' | 'off';
  className?: string;
}

export const FormPassword = React.memo<FormPasswordProps>(function FormPassword({
  name,
  label,
  placeholder,
  showRequired = false,
  autoComplete = 'current-password',
  className = '',
}) {
  const { control } = useFormContext();
  const id = `${name}-${useId()}`;
  const errorId = `${id}-error`;

  return (
    <div className={cx('flex flex-col gap-1', className)}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
          {showRequired && <span className="ml-0.5 text-danger">*</span>}
        </label>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <>
            <Password
              inputId={id}
              name={field.name}
              inputRef={field.ref}
              value={field.value ?? ''}
              onChange={(e) => field.onChange(e.target.value)}
              onBlur={field.onBlur}
              placeholder={placeholder}
              autoComplete={autoComplete}
              feedback={false}
              toggleMask
              // `invalid` styles the inner input; `p-invalid` on the wrapper alone leaves its border grey
              invalid={fieldState.invalid}
              aria-invalid={fieldState.invalid}
              aria-describedby={fieldState.error ? errorId : undefined}
              className={cx('w-full', fieldState.invalid && 'p-invalid')}
              inputClassName="w-full"
              pt={{ iconField: { root: { className: 'w-full' } } }}
            />
            <FormError id={errorId} error={fieldState.error?.message} />
          </>
        )}
      />
    </div>
  );
});
