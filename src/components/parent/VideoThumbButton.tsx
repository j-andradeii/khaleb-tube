/**
 * VideoThumbButton
 *
 * A video thumbnail that opens the preview when pressed, with the red play badge on hover/focus. Shared by the
 * portal's list rows and search results.
 */

import Image from 'next/image';
import { ICON_CONSTANTS } from '@/core/constants';
import { Messages } from '@/core/messages';
import { cx } from '@/core/utils';

interface VideoThumbButtonProps {
  thumbnail: string;
  title: string;
  onPreview: () => void;
  sizes: string;
  className?: string;
}

export function VideoThumbButton({ thumbnail, title, onPreview, sizes, className }: VideoThumbButtonProps) {
  return (
    <button
      type="button"
      onClick={onPreview}
      aria-label={`${Messages.MESSAGE_PREVIEW}: ${title}`}
      className={cx(
        'group relative block aspect-video overflow-hidden rounded-[var(--radius-thumb)] bg-player focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-ring',
        className,
      )}
    >
      <Image src={thumbnail} alt="" fill sizes={sizes} className="object-cover" />
      <span className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden>
        <span className="flex h-10 w-14 items-center justify-center rounded-xl bg-brand-bright text-on-brand shadow-[var(--shadow-lift)]">
          <i className={`${ICON_CONSTANTS.PLAY} text-lg`} />
        </span>
      </span>
    </button>
  );
}
