/**
 * Spinner
 *
 * Loading indicators: `Spinner` (inline or centred), `PageSpinner` (full-screen overlay) and `InlineSpinner`
 * (icon-sized, for buttons and table cells).
 */

'use client';

import React from 'react';
import { ProgressSpinner } from 'primereact/progressspinner';
import { ICON_CONSTANTS } from '@/core/constants';
import { cx } from '@/core/utils';

export interface SpinnerProps {
  size?: 'small' | 'medium' | 'large';
  label?: string;
  center?: boolean;
  className?: string;
}

const SIZE_CLASS: Record<NonNullable<SpinnerProps['size']>, string> = {
  small: 'h-8 w-8',
  medium: 'h-12 w-12',
  large: 'h-20 w-20',
};

export function Spinner({ size = 'medium', label, center = false, className = '' }: SpinnerProps) {
  const spinner = (
    <div className={cx('flex flex-col items-center justify-center gap-2', className)} role="status">
      <ProgressSpinner className={SIZE_CLASS[size]} strokeWidth="4" animationDuration=".8s" />
      {label && <span className="text-sm text-foreground">{label}</span>}
    </div>
  );

  if (!center) return spinner;
  return <div className="flex min-h-[200px] w-full items-center justify-center">{spinner}</div>;
}

export function PageSpinner({ label }: { label?: string }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <Spinner size="large" label={label} />
    </div>
  );
}

export function InlineSpinner({ className = '' }: { className?: string }) {
  return <i className={cx(ICON_CONSTANTS.LOADING, className)} aria-hidden />;
}
