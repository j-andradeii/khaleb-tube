/**
 * FormError
 *
 * A field's validation message. `data-form-error` is the anchor `useScrollToFirstError` scrolls to.
 */

'use client';

import React from 'react';

interface FormErrorProps {
  error?: string;
  id?: string;
}

export function FormError({ error, id }: FormErrorProps) {
  if (!error) return null;
  return (
    <small id={id} className="p-error mt-1 block" data-form-error>
      {error}
    </small>
  );
}
