/**
 * WatchClient
 *
 * Plays `?v=<id>` only when that id is in the catalog; any other id gets the "not on your list" screen and no
 * player is created. When a video ends the next listed one opens (same category first), and "Up next"
 * shows the same order. Every video it can reach comes from the catalog.
 */

'use client';

import React, { useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CatalogError, ChannelAvatar, KIDS_STYLES, StatusMessage, UpNextList } from '@/components/kids';
import { KidsPlayer } from '@/components/player';
import { Spinner } from '@/components/ui/Spinner';
import { ICON_CONSTANTS, ROUTES, SEARCH_PARAMS } from '@/core/constants';
import { Messages } from '@/core/messages';
import { useCatalog } from '@/hooks/queries';
import { findVideo, getUpNext } from '@/lib/catalog';
import { watchHref } from '@/lib/kids-links';
import { cx } from '@/core/utils';

export default function WatchClient() {
  const router = useRouter();
  const videoId = useSearchParams().get(SEARCH_PARAMS.VIDEO);
  const { data: catalog, isPending, isError, refetch } = useCatalog();

  const video = useMemo(() => (catalog ? findVideo(catalog, videoId) : null), [catalog, videoId]);
  const upNext = useMemo(() => (catalog && video ? getUpNext(catalog, video) : []), [catalog, video]);

  const playNext = useCallback(() => {
    const next = upNext[0];
    if (next) router.push(watchHref(next.id));
  }, [router, upNext]);

  if (isPending) return <Spinner center label={Messages.MESSAGE_LOADING} />;
  if (isError || !catalog) return <CatalogError onRetry={() => void refetch()} />;

  if (!video) {
    return (
      <StatusMessage
        icon={ICON_CONSTANTS.BLOCKED}
        title={Messages.MESSAGE_VIDEO_BLOCKED_TITLE}
        text={Messages.MESSAGE_VIDEO_BLOCKED}
        tone="brand"
        headingLevel="h1"
      >
        <Link href={ROUTES.HOME} className={KIDS_STYLES.primaryButton}>
          {Messages.MESSAGE_BACK_HOME}
        </Link>
      </StatusMessage>
    );
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] 2xl:grid-cols-[minmax(0,1fr)_26rem]">
      <section className="flex min-w-0 flex-col gap-4">
        <KidsPlayer video={video} onAdvance={playNext} />
        <div className={cx(KIDS_STYLES.card, 'flex items-start gap-3 p-4')}>
          <ChannelAvatar name={video.channel || video.title} />
          <div className="min-w-0">
            <h1 className="font-display text-xl font-semibold leading-snug sm:text-2xl">{video.title}</h1>
            {video.channel && <p className="font-semibold text-muted">{video.channel}</p>}
          </div>
        </div>
      </section>
      <UpNextList videos={upNext} />
    </div>
  );
}
