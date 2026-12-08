/**
 * KidsPlayer
 *
 * The locked-down video player. The YouTube iframe sits under a layer that takes every click
 * (`pointer-events-none` on the iframe itself), so the child can't reach YouTube's title link, logo or
 * suggestions. A cover hides the iframe whenever the video isn't playing, and the app's own controls give
 * play/pause, ±5 seconds and fullscreen, with no seeking.
 * Mouse clicks on the video play/pause; a touch first shows the controls, like the YouTube app.
 * Keys: Space/K play-pause, ←/→ ±5 s, F fullscreen.
 */

'use client';

import React, { useRef } from 'react';
import { Button } from 'primereact/button';
import { ICON_CONSTANTS, PLAYER } from '@/core/constants';
import { Messages } from '@/core/messages';
import { cx } from '@/core/utils';
import { KIDS_STYLES } from '@/components/kids/kids-styles';
import { useAutoHide } from '@/hooks/useAutoHide';
import { useFullscreen } from '@/hooks/useFullscreen';
import { useYouTubePlayer } from '@/hooks/useYouTubePlayer';
import type { VideoDto } from '@/models/catalog.types';
import { PlayerControls } from './PlayerControls';
import { PlayerCover } from './PlayerCover';

const FRAME_MODE = {
  inline: 'relative aspect-video w-full rounded-[var(--radius-kid)] shadow-[var(--shadow-lift)] ring-[6px] ring-surface',
  native: 'relative h-full w-full',
  // dvh: on phones the browser bars come and go; 100dvh is always the visible height. The top z-index, like real
  // fullscreen: nothing (sticky header, toasts, dev-tool buttons) may sit over the player or its exit button.
  fallback: 'fixed inset-0 z-[2147483647] h-dvh w-full',
} as const;

interface KidsPlayerProps {
  video: VideoDto;
  /** Called when the video ends or can't play; the caller moves on to the next listed video. */
  onAdvance: () => void;
}

export function KidsPlayer({ video, onAdvance }: KidsPlayerProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const lastPointerRef = useRef<string>('mouse');
  // Destructured: the hook's result holds a ref, and React's compiler rules treat a whole object holding one as a ref
  const { mountRef, status, currentTime, duration, togglePlay, skip, restart } = useYouTubePlayer(video.id, onAdvance);
  const fullscreen = useFullscreen(frameRef);
  const controls = useAutoHide(PLAYER.CONTROLS_HIDE_MS);

  const isPlaying = status === 'playing' || status === 'buffering';
  const canControl = isPlaying || status === 'paused';
  const showControls = canControl && (controls.visible || !isPlaying);

  const keyActions: Record<string, () => void> = {
    ' ': togglePlay,
    k: togglePlay,
    ArrowLeft: () => skip(-PLAYER.SKIP_SECONDS),
    ArrowRight: () => skip(PLAYER.SKIP_SECONDS),
    f: () => void fullscreen.toggle(),
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const action = keyActions[event.key];
    // Let buttons handle their own Space/Enter
    if (!action || (event.key === ' ' && event.target !== event.currentTarget)) return;
    event.preventDefault();
    controls.reveal();
    action();
  };

  const onShieldClick = () => {
    controls.reveal();
    if (lastPointerRef.current === 'mouse') togglePlay();
  };

  return (
    <div
      ref={frameRef}
      role="region"
      aria-label={`Video player: ${video.title}`}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerMove={controls.reveal}
      className={cx(
        'overflow-hidden bg-player text-on-player outline-none focus-visible:ring-4 focus-visible:ring-primary',
        // One position/size set per mode: `relative` and `fixed` in one class list would let CSS order pick
        FRAME_MODE[fullscreen.isFallback ? 'fallback' : fullscreen.isFullscreen ? 'native' : 'inline'],
        !showControls && isPlaying && 'cursor-none',
      )}
    >
      <div ref={mountRef} className="pointer-events-none absolute inset-0 [&_iframe]:h-full [&_iframe]:w-full" aria-hidden />

      {/* Takes every click meant for the video, so none ever reaches the YouTube iframe */}
      <div
        className="absolute inset-0"
        onPointerDown={(event) => {
          lastPointerRef.current = event.pointerType;
        }}
        onClick={onShieldClick}
        aria-hidden
      />

      {!isPlaying && (
        <PlayerCover thumbnail={video.thumbnail}>
          {status === 'loading' && <i className={cx(ICON_CONSTANTS.LOADING, 'text-5xl')} aria-label={Messages.MESSAGE_LOADING} />}
          {status === 'ended' && (
            <Button type="button" label={Messages.MESSAGE_WATCH_AGAIN} icon={ICON_CONSTANTS.REPLAY} onClick={restart} className={KIDS_STYLES.primaryButton} />
          )}
          {status === 'error' && <p className="px-6 text-center font-display text-xl font-semibold">{Messages.MESSAGE_CATALOG_UNAVAILABLE}</p>}
        </PlayerCover>
      )}

      {showControls && (
        <PlayerControls
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          isFullscreen={fullscreen.isFullscreen}
          onTogglePlay={togglePlay}
          onSkip={skip}
          onToggleFullscreen={() => void fullscreen.toggle()}
        />
      )}
    </div>
  );
}
