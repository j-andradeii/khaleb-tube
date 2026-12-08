/**
 * SearchPill
 *
 * The YouTube-style search pill (rounded field + grey search button) used by the kids top bar and the parent
 * portal. It only reports what was searched; the caller decides where that goes. Its look lives in
 * `.kids-search` (styles/kids.css), unlayered so the field never loses its padding to Tailwind's preflight.
 */

'use client';

import React, { useId, useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { ICON_CONSTANTS } from '@/core/constants';
import { cx } from '@/core/utils';

interface SearchPillProps {
  placeholder: string;
  onSearch: (query: string) => void;
  className?: string;
}

export function SearchPill({ placeholder, onSearch, className }: SearchPillProps) {
  const inputId = useId();
  const [value, setValue] = useState('');

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(value.trim());
  };

  return (
    <form role="search" onSubmit={onSubmit} className={cx('kids-search', className)}>
      <label htmlFor={inputId} className="sr-only">
        {placeholder}
      </label>
      <InputText
        id={inputId}
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
      />
      <Button type="submit" icon={`${ICON_CONSTANTS.SEARCH} text-lg`} aria-label={placeholder} />
    </form>
  );
}
