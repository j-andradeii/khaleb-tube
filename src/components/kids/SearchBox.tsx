/**
 * SearchBox
 *
 * YouTube-style search pill over the child's own list (never YouTube): submitting goes to `/?q=<text>`, which
 * filters the catalog. An empty search goes back home. Its look lives in `.kids-search` (styles/kids.css),
 * unlayered so the field never loses its padding to Tailwind's preflight.
 */

'use client';

import React, { useId, useState } from 'react';
import { useRouter } from 'next/navigation';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { ICON_CONSTANTS, ROUTES } from '@/core/constants';
import { Messages } from '@/core/messages';
import { searchHref } from '@/lib/kids-links';

export function SearchBox() {
  const router = useRouter();
  const inputId = useId();
  const [value, setValue] = useState('');

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = value.trim();
    router.push(query ? searchHref(query) : ROUTES.HOME);
  };

  return (
    <form role="search" onSubmit={onSubmit} className="kids-search">
      <label htmlFor={inputId} className="sr-only">
        {Messages.MESSAGE_SEARCH_PLACEHOLDER}
      </label>
      <InputText
        id={inputId}
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={Messages.MESSAGE_SEARCH_PLACEHOLDER}
      />
      <Button
        type="submit"
        icon={`${ICON_CONSTANTS.SEARCH} text-lg`}
        aria-label={Messages.MESSAGE_SEARCH_PLACEHOLDER}
      />
    </form>
  );
}
