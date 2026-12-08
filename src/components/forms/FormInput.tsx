/**
 * FormInput
 *
 * PrimeReact `InputText` bound to the surrounding React Hook Form context by `name`. Shows the label, the
 * required mark and the field's error; `format` applies a transform from `input-formatters.ts`.
 */

'use client';

import React, { useId } from 'react';
import { InputText } from 'primereact/inputtext';
import { Controller, useFormContext } from 'react-hook-form';
import { cx } from '@/core/utils';
import { FormError } from './FormError';
import { INPUT_FORMATTERS, type InputFormat } from './input-formatters';

interface FormInputProps {
  name: string;
  label?: string;
  placeholder?: string;
  showRequired?: boolean;
  format?: InputFormat;
  type?: React.HTMLInputTypeAttribute;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
  autoComplete?: string;
  readOnly?: boolean;
  disabled?: boolean;
  className?: string;
  inputClassName?: string;
}

export const FormInput = React.memo<FormInputProps>(function FormInput({
  name,
  label,
  placeholder,
  showRequired = false,
  format,
  type = 'text',
  inputMode,
  autoComplete = 'off',
  readOnly = false,
  disabled = false,
  className = '',
  inputClassName = '',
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
            <InputText
              id={id}
              name={field.name}
              ref={field.ref}
              value={field.value ?? ''}
              onChange={(e) => {
                const next = format ? INPUT_FORMATTERS[format](e.target.value) : e.target.value;
                if (next !== null) field.onChange(next);
              }}
              onBlur={field.onBlur}
              placeholder={placeholder}
              type={type}
              inputMode={inputMode}
              autoComplete={autoComplete}
              readOnly={readOnly}
              disabled={disabled}
              aria-invalid={fieldState.invalid}
              aria-describedby={fieldState.error ? errorId : undefined}
              className={cx('w-full', fieldState.invalid && 'p-invalid', inputClassName)}
            />
            <FormError id={errorId} error={fieldState.error?.message} />
          </>
        )}
      />
    </div>
  );
});
