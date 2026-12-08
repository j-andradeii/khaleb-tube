/**
 * useScrollToFirstError
 *
 * React Hook Form's `shouldFocusError` can't reach PrimeReact controls inside `Controller`, so invalid
 * submits never scroll. This handler, passed as `handleSubmit(onValid, scrollToError)`, scrolls the topmost
 * `.p-invalid` / `[data-form-error]` in the submitted form into view and focuses it when it is a text input.
 */

'use client';

import { useCallback } from 'react';
import type { BaseSyntheticEvent } from 'react';
import type { FieldErrors } from 'react-hook-form';

const ERROR_ANCHOR_SELECTOR = '.p-invalid, [data-form-error]';
const FOCUSABLE_TEXT_SELECTOR =
  'input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=hidden]), textarea';

// getClientRects is empty for display:none and detached nodes, and (unlike offsetParent) works inside fixed modals
const isVisible = (el: HTMLElement): boolean => el.getClientRects().length > 0;

export function scrollToFirstError(root?: ParentNode | null): void {
  if (typeof window === 'undefined') return;

  // Two frames: let React commit the new `.p-invalid` markers before querying
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      const anchors = Array.from((root ?? document).querySelectorAll<HTMLElement>(ERROR_ANCHOR_SELECTOR)).filter(
        isVisible,
      );
      if (anchors.length === 0) return;

      const target = anchors.reduce((top, el) =>
        el.getBoundingClientRect().top < top.getBoundingClientRect().top ? el : top,
      );
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });

      const focusable = target.matches(FOCUSABLE_TEXT_SELECTOR)
        ? target
        : target.querySelector<HTMLElement>(FOCUSABLE_TEXT_SELECTOR);
      // preventScroll so focusing doesn't fight the smooth scroll
      focusable?.focus({ preventScroll: true });
    });
  });
}

export function useScrollToFirstError() {
  return useCallback((_errors: FieldErrors, event?: BaseSyntheticEvent) => {
    const form = event?.target instanceof HTMLElement ? event.target.closest('form') : null;
    scrollToFirstError(form);
  }, []);
}
