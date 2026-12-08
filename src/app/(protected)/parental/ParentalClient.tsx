/**
 * ParentalClient
 *
 * Parent portal "My videos": category tiles (`?c=`), the category's heading with its count and "Add videos",
 * and its videos with preview and remove (confirmed first). Reads the same catalog as the kids app, so what
 * is listed here is exactly what the child can watch.
 */

'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { Toast } from 'primereact/toast';
import { CatalogError, CategoryBar, CategoryHeading, kidsButton, StatusMessage, VideoGridSkeleton } from '@/components/kids';
import { ManagedVideoRow, VideoPreviewDialog } from '@/components/parent';
import { ICON_CONSTANTS, SEARCH_PARAMS } from '@/core/constants';
import { Messages } from '@/core/messages';
import { categoryStyle } from '@/data/category-style';
import { useRemoveVideo } from '@/hooks/mutations';
import { useCatalog } from '@/hooks/queries';
import { pickCategory } from '@/lib/catalog';
import { portalAddHref, portalCategoryHref } from '@/lib/kids-links';
import type { VideoDto } from '@/models/catalog.types';

export default function ParentalClient() {
  const slug = useSearchParams().get(SEARCH_PARAMS.CATEGORY);
  const { data: catalog, isPending, isError, refetch } = useCatalog();
  const removeVideo = useRemoveVideo();
  const toast = useRef<Toast>(null);
  const [preview, setPreview] = useState<VideoDto | null>(null);

  const category = useMemo(() => (catalog ? pickCategory(catalog, slug) : null), [catalog, slug]);
  const style = useMemo(
    () => (catalog && category ? categoryStyle(category.name, catalog.categories.indexOf(category)) : null),
    [catalog, category],
  );

  const confirmRemove = (video: VideoDto) =>
    confirmDialog({
      header: Messages.MESSAGE_REMOVE_CONFIRM_TITLE,
      message: `“${video.title}” — ${Messages.MESSAGE_REMOVE_CONFIRM}`,
      icon: ICON_CONSTANTS.TRASH,
      acceptLabel: Messages.MESSAGE_REMOVE,
      rejectLabel: 'Cancel',
      acceptClassName: kidsButton('primary', 'sm'),
      rejectClassName: kidsButton('chip', 'sm'),
      className: 'font-kids w-[min(28rem,92vw)]',
      accept: () =>
        removeVideo.mutate(
          { videoId: video.id, categorySlug: video.categorySlug },
          {
            onSuccess: () => toast.current?.show({ severity: 'success', summary: Messages.MESSAGE_REMOVED }),
            onError: (error) => toast.current?.show({ severity: 'error', summary: error.message }),
          },
        ),
    });

  if (isPending) return <VideoGridSkeleton count={4} />;
  if (isError || !catalog) return <CatalogError onRetry={() => void refetch()} />;

  const removingId = removeVideo.isPending ? removeVideo.variables?.videoId : undefined;

  return (
    <>
      {/* Above the phone tab bar */}
      <Toast ref={toast} position="bottom-center" className="max-md:bottom-24" />
      <ConfirmDialog />
      <VideoPreviewDialog video={preview} onHide={() => setPreview(null)} />

      <CategoryBar categories={catalog.categories} activeSlug={category?.slug ?? null} hrefFor={portalCategoryHref} />

      {category && style ? (
        <section>
          <CategoryHeading title={category.name} icon={style.icon} colour={style} count={category.videos.length}>
            <Link href={portalAddHref(category.slug)} className={kidsButton('primary', 'sm')}>
              <i className={ICON_CONSTANTS.PLUS} aria-hidden />
              {Messages.MESSAGE_NAV_ADD_VIDEOS}
            </Link>
          </CategoryHeading>
          {category.videos.length === 0 ? (
            <StatusMessage icon={ICON_CONSTANTS.VIDEO} title={Messages.MESSAGE_CATALOG_EMPTY} text={Messages.MESSAGE_ADD_VIDEOS_HINT} />
          ) : (
            <ul className="grid gap-3 2xl:grid-cols-2">
              {category.videos.map((video) => (
                <li key={video.id}>
                  <ManagedVideoRow
                    video={video}
                    removing={removingId === video.id}
                    onPreview={() => setPreview(video)}
                    onRemove={() => confirmRemove(video)}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <StatusMessage icon={ICON_CONSTANTS.VIDEO} title={Messages.MESSAGE_CATALOG_EMPTY} headingLevel="h1" />
      )}
    </>
  );
}
