/**
 * HomeClient
 *
 * The home screen: the selected category's videos (`?c=<slug>`, else the first tab), or search results over
 * the whole list (`?q=<text>`). Only catalog videos are ever shown.
 */

'use client';

import React, { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { CatalogError, CategoryBar, CategoryHeading, VideoGrid, VideoGridSkeleton } from '@/components/kids';
import { ICON_CONSTANTS, SEARCH_PARAMS } from '@/core/constants';
import { Messages } from '@/core/messages';
import { useCatalog } from '@/hooks/queries';
import { pickCategory, searchVideos } from '@/lib/catalog';
import { categoryStyle } from '@/data/category-style';

// Search results borrow the blue palette slot: calm, and distinct from the red "stop" screens
const SEARCH_STYLE_INDEX = 3;

export default function HomeClient() {
  const searchParams = useSearchParams();
  const query = searchParams.get(SEARCH_PARAMS.QUERY)?.trim() ?? '';
  const slug = searchParams.get(SEARCH_PARAMS.CATEGORY);
  const { data: catalog, isPending, isError, refetch } = useCatalog();

  const category = useMemo(() => (catalog ? pickCategory(catalog, slug) : null), [catalog, slug]);
  const results = useMemo(() => (catalog && query ? searchVideos(catalog, query) : []), [catalog, query]);
  const style = useMemo(() => {
    if (!catalog || !category) return null;
    return categoryStyle(category.name, catalog.categories.indexOf(category));
  }, [catalog, category]);

  if (isPending) return <VideoGridSkeleton />;
  if (isError || !catalog) return <CatalogError onRetry={() => void refetch()} />;

  return (
    <>
      <CategoryBar categories={catalog.categories} activeSlug={query ? null : (category?.slug ?? null)} />
      {query ? (
        <section>
          <CategoryHeading
            title={`${Messages.MESSAGE_SEARCH_RESULTS} “${query}”`}
            icon={ICON_CONSTANTS.SEARCH}
            colour={categoryStyle('', SEARCH_STYLE_INDEX)}
            count={results.length}
          />
          <VideoGrid videos={results} emptyText={Messages.MESSAGE_NO_SEARCH_RESULTS} />
        </section>
      ) : (
        <section>
          {category && style ? (
            <CategoryHeading title={category.name} icon={style.icon} colour={style} count={category.videos.length} />
          ) : (
            <h1 className="sr-only">{Messages.MESSAGE_CATALOG_EMPTY}</h1>
          )}
          <VideoGrid videos={category?.videos ?? []} emptyText={Messages.MESSAGE_CATALOG_EMPTY} />
        </section>
      )}
    </>
  );
}
