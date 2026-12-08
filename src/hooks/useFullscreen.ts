/**
 * useFullscreen
 *
 * Fullscreen for one element (the player frame, so the app's controls stay on top of the video). Uses the
 * Fullscreen API, the `webkit` prefix on older Safari, and on browsers with neither (iPhone Safari) falls
 * back to a CSS "fills the window" mode the caller styles with `isFallback`; Escape leaves it.
 */

'use client';

import { useCallback, useEffect, useState } from 'react';

type FullscreenElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

const currentFullscreenElement = (): Element | null => {
  const doc = document as FullscreenDocument;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
};

const exitNativeFullscreen = async (): Promise<void> => {
  const doc = document as FullscreenDocument;
  if (typeof doc.exitFullscreen === 'function') await doc.exitFullscreen();
  else await doc.webkitExitFullscreen?.();
};

/** True when the element went fullscreen natively. */
const requestNativeFullscreen = async (element: FullscreenElement): Promise<boolean> => {
  try {
    if (typeof element.requestFullscreen === 'function') {
      await element.requestFullscreen();
      return true;
    }
    if (typeof element.webkitRequestFullscreen === 'function') {
      await element.webkitRequestFullscreen();
      return true;
    }
  } catch {
    // Refused (e.g. iframe policy): use the CSS fallback below
  }
  return false;
};

export const useFullscreen = (targetRef: React.RefObject<HTMLElement | null>) => {
  const [isNative, setIsNative] = useState(false);
  const [isFallback, setIsFallback] = useState(false);

  useEffect(() => {
    const onChange = () => setIsNative(currentFullscreenElement() === targetRef.current && targetRef.current !== null);
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('webkitfullscreenchange', onChange);
    };
  }, [targetRef]);

  useEffect(() => {
    if (!isFallback) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsFallback(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFallback]);

  const toggle = useCallback(async () => {
    const element = targetRef.current as FullscreenElement | null;
    if (!element) return;
    if (isFallback) {
      setIsFallback(false);
      return;
    }
    if (currentFullscreenElement()) {
      await exitNativeFullscreen();
      return;
    }
    if (!(await requestNativeFullscreen(element))) setIsFallback(true);
  }, [targetRef, isFallback]);

  return { isFullscreen: isNative || isFallback, isFallback, toggle };
};
