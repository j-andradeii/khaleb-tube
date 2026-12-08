/**
 * YouTube IFrame API Loader (browser only)
 *
 * Injects https://www.youtube.com/iframe_api once and resolves with `window.YT` when it calls
 * `onYouTubeIframeAPIReady`. Later callers share the same promise; a failed load can be retried.
 */

import type { YTNamespace } from '@/models/youtube-player.types';

const IFRAME_API_SRC = 'https://www.youtube.com/iframe_api';

declare global {
  interface Window {
    YT?: Partial<YTNamespace>;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTNamespace> | null = null;

const readyApi = (): YTNamespace | null => (window.YT?.Player ? (window.YT as YTNamespace) : null);

export const loadYouTubeIframeApi = (): Promise<YTNamespace> => {
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const existing = readyApi();
    if (existing) {
      resolve(existing);
      return;
    }
    // Keep any other listener (e.g. a dev-tools extension) working
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      const api = readyApi();
      if (api) resolve(api);
      else reject(new Error('YouTube IFrame API loaded without a Player'));
    };

    const script = document.createElement('script');
    script.src = IFRAME_API_SRC;
    script.async = true;
    script.onerror = () => {
      apiPromise = null;
      script.remove();
      reject(new Error('YouTube IFrame API failed to load'));
    };
    document.head.appendChild(script);
  });

  return apiPromise;
};
