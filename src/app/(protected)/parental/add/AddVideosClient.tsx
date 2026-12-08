/**
 * AddVideosClient
 *
 * Parent portal "Add videos": pick the category in "Save to" (`?c=` preselects it), search YouTube or paste a
 * link, preview a result and add it. Each result shows whether it is already in the chosen category and which
 * other categories have it, from the same catalog the kids app reads.
 */

'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Message } from 'primereact/message';
import { Toast } from 'primereact/toast';
import { CatalogError, KIDS_STYLES, SearchPill, StatusMessage, VideoGridSkeleton } from '@/components/kids';
import { CategoryPicker, SearchResultCard, VideoPreviewDialog } from '@/components/parent';
import { HTTP_STATUS, ICON_CONSTANTS, SEARCH_PARAMS } from '@/core/constants';
import { Messages } from '@/core/messages';
import { cx } from '@/core/utils';
import { useAddVideo } from '@/hooks/mutations';
import { useCatalog, useYouTubeSearch } from '@/hooks/queries';
import { categoriesByVideo, pickCategory } from '@/lib/catalog';
import type { CategoryDto, VideoSearchResultDto } from '@/models/catalog.types';

// 503 (no API key) and 422 (link can't be embedded) are guidance, not failures
const HINT_STATUSES = new Set<number>([HTTP_STATUS.SERVICE_UNAVAILABLE, HTTP_STATUS.UNPROCESSABLE_ENTITY]);

export default function AddVideosClient() {
  const initialSlug = useSearchParams().get(SEARCH_PARAMS.CATEGORY);
  const { data: catalog, isPending, isError, refetch } = useCatalog();
  const [chosenSlug, setChosenSlug] = useState<string | null>(initialSlug);
  const [query, setQuery] = useState('');
  const search = useYouTubeSearch(query);
  const addVideo = useAddVideo();
  const toast = useRef<Toast>(null);
  const [preview, setPreview] = useState<VideoSearchResultDto | null>(null);

  const category = useMemo(() => (catalog ? pickCategory(catalog, chosenSlug) : null), [catalog, chosenSlug]);
  const membership = useMemo(() => (catalog ? categoriesByVideo(catalog) : new Map<string, CategoryDto[]>()), [catalog]);

  if (isPending) return <VideoGridSkeleton count={4} />;
  if (isError || !catalog) return <CatalogError onRetry={() => void refetch()} />;

  const add = (video: VideoSearchResultDto) => {
    if (!category) return;
    addVideo.mutate(
      { videoId: video.id, categorySlug: category.slug },
      {
        onSuccess: () => toast.current?.show({ severity: 'success', summary: `${Messages.MESSAGE_ADDED_TO} ${category.name}` }),
        onError: (error) => toast.current?.show({ severity: 'error', summary: error.message }),
      },
    );
  };

  const addingId = addVideo.isPending ? addVideo.variables?.videoId : undefined;
  const results = search.data?.results ?? [];
  const searchHint = search.error?.status !== undefined && HINT_STATUSES.has(search.error.status);

  return (
    <>
      {/* Above the phone tab bar */}
      <Toast ref={toast} position="bottom-center" className="max-md:bottom-24" />
      <VideoPreviewDialog video={preview} onHide={() => setPreview(null)} />

      <h1 className="mb-4 font-display text-3xl font-semibold">{Messages.MESSAGE_NAV_ADD_VIDEOS}</h1>

      <section className={cx(KIDS_STYLES.card, 'mb-6 flex flex-col gap-5 p-4 sm:p-5')}>
        <CategoryPicker categories={catalog.categories} value={category?.slug ?? null} onChange={setChosenSlug} />
        <SearchPill placeholder={Messages.MESSAGE_YOUTUBE_SEARCH_PLACEHOLDER} onSearch={setQuery} className="max-w-none" />
      </section>

      {search.error && (
        <Message severity={searchHint ? 'warn' : 'error'} text={search.error.message} className="mb-5 w-full justify-start" />
      )}

      {!query && (
        <StatusMessage icon={ICON_CONSTANTS.SEARCH} title={Messages.MESSAGE_YOUTUBE_SEARCH_START} text={Messages.MESSAGE_YOUTUBE_SEARCH_START_HINT} />
      )}
      {query && search.isFetching && <VideoGridSkeleton />}
      {query && search.isSuccess && !search.isFetching && results.length === 0 && (
        <StatusMessage icon={ICON_CONSTANTS.SEARCH} title={Messages.MESSAGE_YOUTUBE_NO_RESULTS} />
      )}
      {query && !search.isFetching && results.length > 0 && (
        <ul className={KIDS_STYLES.videoGrid}>
          {results.map((video) => {
            const inCategories = membership.get(video.id) ?? [];
            return (
              <li key={video.id}>
                <SearchResultCard
                  video={video}
                  addedHere={inCategories.some((item) => item.slug === category?.slug)}
                  alsoIn={inCategories.filter((item) => item.slug !== category?.slug).map((item) => item.name)}
                  adding={addingId === video.id}
                  onPreview={() => setPreview(video)}
                  onAdd={() => add(video)}
                />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
