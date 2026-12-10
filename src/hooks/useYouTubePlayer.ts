/**
 * useYouTubePlayer
 *
 * Owns one YouTube IFrame player for the life of the watch page and swaps videos with `loadVideoById`,
 * so a new video starts in the same iframe (autoplay keeps working after the first tap).
 * The player is created with YouTube's own controls, keyboard, fullscreen, annotations, captions and related
 * videos turned off: the app draws its own controls and never lets YouTube show where to go next.
 */

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { PLAYER } from '@/core/constants';
import { clamp } from '@/core/utils';
import { loadYouTubeIframeApi } from '@/lib/youtube-iframe-api';
import { YT_PLAYER_STATE, type PlayerStatus, type YTPlayer } from '@/models/youtube-player.types';

// youtube-nocookie: no tracking cookies until the video plays, the same player otherwise
const PLAYER_HOST = 'https://www.youtube-nocookie.com';

const PLAYER_VARS = {
  autoplay: 1,
  // Captions off by default; hideCaptions() below also overrides a viewer's "always show captions" setting
  cc_load_policy: 0,
  controls: 0,
  disablekb: 1,
  fs: 0,
  iv_load_policy: 3,
  playsinline: 1,
  rel: 0,
} as const;

// The captions module goes by "captions" in the current player and "cc" in older ones
const CAPTION_MODULES = ['captions', 'cc'] as const;

/** Unloads YouTube's captions module, so no captions show whatever the viewer's YouTube settings say. */
const hideCaptions = (player: YTPlayer): void => {
  CAPTION_MODULES.forEach((module) => {
    try {
      player.unloadModule?.(module);
    } catch {
      // A player without that module has nothing to hide
    }
  });
};

/** YouTube state → what the app shows. Unstarted/cued count as paused so the play cover shows. */
const STATUS_BY_STATE: Record<number, PlayerStatus> = {
  [YT_PLAYER_STATE.UNSTARTED]: 'paused',
  [YT_PLAYER_STATE.ENDED]: 'ended',
  [YT_PLAYER_STATE.PLAYING]: 'playing',
  [YT_PLAYER_STATE.PAUSED]: 'paused',
  [YT_PLAYER_STATE.BUFFERING]: 'buffering',
  [YT_PLAYER_STATE.CUED]: 'paused',
};

export interface YouTubePlayerControls {
  /** Attach to an empty element; the hook puts the iframe inside it. */
  mountRef: React.RefObject<HTMLDivElement | null>;
  status: PlayerStatus;
  currentTime: number;
  duration: number;
  togglePlay: () => void;
  pause: () => void;
  skip: (seconds: number) => void;
  restart: () => void;
}

/**
 * @param videoId the video to play; changing it loads the new video in the same player
 * @param onAdvance called when the video ends or can't play, so the caller can move to the next one
 */
export const useYouTubePlayer = (videoId: string, onAdvance: () => void): YouTubePlayerControls => {
  const mountRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const readyRef = useRef(false);
  const loadedIdRef = useRef<string | null>(null);
  const videoIdRef = useRef(videoId);
  const onAdvanceRef = useRef(onAdvance);
  const [status, setStatus] = useState<PlayerStatus>('loading');
  const [time, setTime] = useState({ current: 0, duration: 0 });

  // Latest values for the player's callbacks, which are bound once at creation
  useEffect(() => {
    videoIdRef.current = videoId;
    onAdvanceRef.current = onAdvance;
  });

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let cancelled = false;
    // YouTube replaces its target element with the iframe; a child React doesn't own keeps React's tree intact
    const target = document.createElement('div');
    mount.appendChild(target);

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled) return;
        playerRef.current = new YT.Player(target, {
          host: PLAYER_HOST,
          width: '100%',
          height: '100%',
          playerVars: { ...PLAYER_VARS, origin: window.location.origin },
          events: {
            onReady: (event) => {
              readyRef.current = true;
              hideCaptions(event.target);
              loadedIdRef.current = videoIdRef.current;
              event.target.loadVideoById(videoIdRef.current);
            },
            onStateChange: (event) => {
              setStatus(STATUS_BY_STATE[event.data] ?? 'paused');
              // Each new video loads captions again if the viewer's settings ask for them
              if (event.data === YT_PLAYER_STATE.PLAYING) hideCaptions(event.target);
              // Keeps time and duration right while paused too (polling only runs during playback)
              setTime({ current: event.target.getCurrentTime(), duration: event.target.getDuration() });
              if (event.data === YT_PLAYER_STATE.ENDED) onAdvanceRef.current();
            },
            onError: () => {
              setStatus('error');
              onAdvanceRef.current();
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });

    return () => {
      cancelled = true;
      readyRef.current = false;
      loadedIdRef.current = null;
      playerRef.current?.destroy();
      playerRef.current = null;
      mount.replaceChildren();
    };
  }, []);

  useEffect(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current || loadedIdRef.current === videoId) return;
    loadedIdRef.current = videoId;
    player.loadVideoById(videoId);
  }, [videoId]);

  useEffect(() => {
    if (status !== 'playing') return;
    const interval = window.setInterval(() => {
      const player = playerRef.current;
      if (player) setTime({ current: player.getCurrentTime(), duration: player.getDuration() });
    }, PLAYER.PROGRESS_POLL_MS);
    return () => window.clearInterval(interval);
  }, [status]);

  const togglePlay = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    if (status === 'playing' || status === 'buffering') player.pauseVideo();
    else player.playVideo();
  }, [status]);

  const pause = useCallback(() => {
    playerRef.current?.pauseVideo();
  }, []);

  /** Relative jump only (±`PLAYER.SKIP_SECONDS`); there is deliberately no way to seek to an arbitrary point. */
  const skip = useCallback((seconds: number) => {
    const player = playerRef.current;
    if (!player) return;
    const duration = player.getDuration();
    const next = clamp(player.getCurrentTime() + seconds, 0, Math.max(0, duration - PLAYER.END_GUARD_SECONDS));
    player.seekTo(next, true);
    setTime({ current: next, duration });
  }, []);

  const restart = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    player.seekTo(0, true);
    player.playVideo();
  }, []);

  return { mountRef, status, currentTime: time.current, duration: time.duration, togglePlay, pause, skip, restart };
};
