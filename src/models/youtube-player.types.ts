/**
 * YouTube IFrame Player Types
 *
 * The small slice of the IFrame Player API (https://developers.google.com/youtube/iframe_api_reference) the
 * player uses, typed here instead of pulling in a types package for a handful of members.
 */

/** `onStateChange` data values. */
export const YT_PLAYER_STATE = {
  UNSTARTED: -1,
  ENDED: 0,
  PLAYING: 1,
  PAUSED: 2,
  BUFFERING: 3,
  CUED: 5,
} as const;

export interface YTPlayer {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  loadVideoById(videoId: string): void;
  getCurrentTime(): number;
  getDuration(): number;
  destroy(): void;
  /** Undocumented but long-standing: `unloadModule('captions')` turns captions off. Optional: it may disappear. */
  unloadModule?(module: string): void;
}

export interface YTPlayerEvent {
  target: YTPlayer;
  data: number;
}

export interface YTPlayerOptions {
  host?: string;
  width?: string;
  height?: string;
  videoId?: string;
  playerVars?: Record<string, string | number>;
  events?: {
    onReady?: (event: YTPlayerEvent) => void;
    onStateChange?: (event: YTPlayerEvent) => void;
    onError?: (event: YTPlayerEvent) => void;
  };
}

export interface YTNamespace {
  Player: new (element: HTMLElement, options: YTPlayerOptions) => YTPlayer;
}

/** What the player shows: `paused` also covers "not started yet" (autoplay blocked) so a play cover is shown. */
export type PlayerStatus = 'loading' | 'playing' | 'paused' | 'buffering' | 'ended' | 'error';
