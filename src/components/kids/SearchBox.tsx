/**
 * SearchBox
 *
 * The kids top-bar search over the child's own list (never YouTube): submitting goes to `/?q=<text>`, which
 * filters the catalog. An empty search goes back home.
 */

'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/core/constants';
import { Messages } from '@/core/messages';
import { searchHref } from '@/lib/kids-links';
import { SearchPill } from './SearchPill';

export function SearchBox() {
  const router = useRouter();
  return (
    <SearchPill
      placeholder={Messages.MESSAGE_SEARCH_PLACEHOLDER}
      onSearch={(query) => router.push(query ? searchHref(query) : ROUTES.HOME)}
    />
  );
}
