/**
 * useFullscreen
 *
 * Fullscreen for one element (the player frame, so the app's controls stay on top of the video). Uses the
 * Fullscreen API (or its `webkit` prefix) only where the document says element fullscreen is enabled, and only
 * keeps it if the element really became fullscreen. Otherwise (iPhone WebKit: Safari, Brave…) it uses a CSS
 * "fills the screen" mode that the caller styles with `isFallback`; page scrolling is locked meanwhile and
 * Escape leaves it.
 * Why the check matters: iPhone WebKit has `webkitRequestFullscreen` on elements, but calling it lifts the
 * element out of the page without showing it fullscreen, so the video just disappears.
 */

'use client';

import { useCallback, useEffect, useState } from 'react';

type FullscreenElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
type FullscreenDocument = Document & {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};
type LockableOrientation = ScreenOrientation & { lock?: (orientation: 'landscape') => Promise<void> };

const fullscreenDocument = (): FullscreenDocument => document as FullscreenDocument;

const currentFullscreenElement = (): Element | null => {
  const doc = fullscreenDocument();
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
};

const nativeFullscreenEnabled = (): boolean => {
  const doc = fullscreenDocument();
  return Boolean(doc.fullscreenEnabled || doc.webkitFullscreenEnabled);
};

const exitNativeFullscreen = async (): Promise<void> => {
  const doc = fullscreenDocument();
  if (typeof doc.exitFullscreen === 'function') await doc.exitFullscreen();
  else await doc.webkitExitFullscreen?.();
};

/** True only when the element is now the fullscreen element; anything less is backed out. */
const requestNativeFullscreen = async (element: FullscreenElement): Promise<boolean> => {
  if (!nativeFullscreenEnabled()) return false;
  try {
    if (typeof element.requestFullscreen === 'function') await element.requestFullscreen();
    else if (typeof element.webkitRequestFullscreen === 'function') await element.webkitRequestFullscreen();
    else return false;
  } catch {
    // Refused (e.g. no user gesture, iframe policy): use the CSS fallback
    return false;
  }
  if (currentFullscreenElement() === element) return true;
  if (currentFullscreenElement()) await exitNativeFullscreen().catch(() => undefined);
  return false;
};

/** Phones play videos sideways; Android allows this in fullscreen, other browsers just say no. */
const lockLandscape = (): void => {
  const orientation = (typeof screen !== 'undefined' ? screen.orientation : undefined) as LockableOrientation | undefined;
  orientation?.lock?.('landscape').catch(() => undefined);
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
    // The page behind must not scroll under the "fullscreen" player
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.documentElement.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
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
    if (await requestNativeFullscreen(element)) lockLandscape();
    else setIsFallback(true);
  }, [targetRef, isFallback]);

  return { isFullscreen: isNative || isFallback, isFallback, toggle };
};
