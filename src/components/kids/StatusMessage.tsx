/**
 * StatusMessage
 *
 * The friendly centred message for empty lists, errors and blocked videos: a big round coloured icon, a
 * rounded heading, a line of text and optional actions.
 */

import React from 'react';
import { cx } from '@/core/utils';

const TONE = {
  sun: 'bg-sun text-on-sun',
  brand: 'bg-brand text-on-brand',
} as const;

interface StatusMessageProps {
  icon: string;
  title: string;
  text?: string;
  /** `brand` (red) for "stop" moments such as a blocked video; `sun` (yellow) for everything else. */
  tone?: keyof typeof TONE;
  /** `h1` when the message is the whole page (e.g. a blocked video). */
  headingLevel?: 'h1' | 'h2';
  children?: React.ReactNode;
}

export function StatusMessage({ icon, title, text, tone = 'sun', headingLevel = 'h2', children }: StatusMessageProps) {
  const Heading = headingLevel;

  return (
    <div className="flex flex-col items-center gap-3 px-4 py-14 text-center" role="status">
      <span className={cx('kids-bounce flex h-24 w-24 items-center justify-center rounded-full shadow-[var(--shadow-chunky)]', TONE[tone])}>
        <i className={cx(icon, 'text-4xl')} aria-hidden />
      </span>
      <Heading className="font-display text-2xl font-semibold text-foreground">{title}</Heading>
      {text && <p className="max-w-sm text-lg text-muted">{text}</p>}
      {children}
    </div>
  );
}
