import { useCallback, useEffect, useMemo } from 'react';
import { useGetIdentity } from '@refinedev/core';
import { useInfiniteQuery, useQueries, useQueryClient, type InfiniteData } from '@tanstack/react-query';

import { authProvider } from '../providers';
import { arrayOf, getId } from '../utils';
import { fetchResource } from '../utils/fetchResource';
import { subscribeToTopic } from '../utils/notifications';
import type { Identity } from '../types';

type CollectionPage = { items: any[]; next?: string; totalItems?: number };

type CollectionOptions = {
  /** Add or remove the items notified by the Pod */
  liveUpdates?: boolean;
  /** Fetch the items given as URIs */
  dereferenceItems?: boolean;
  filter?: (item: any) => boolean;
};

const EMPTY: any[] = [];

/**
 * Read an ActivityPub collection, given its URI or a predicate of the user's WebID (e.g. `followers`).
 * Collections on other servers are read through the user's Pod proxy.
 */
const useCollection = (
  predicateOrUri?: string,
  { liveUpdates = false, dereferenceItems = false, filter }: CollectionOptions = {}
) => {
  const { data: identity } = useGetIdentity<Identity>();
  const queryClient = useQueryClient();
  const webId = identity?.id;

  const url = predicateOrUri?.startsWith('http')
    ? predicateOrUri
    : predicateOrUri && getId(identity?.webIdData?.[predicateOrUri]);

  const queryKey = useMemo(() => ['collection', url, webId], [url, webId]);

  const query = useInfiniteQuery({
    queryKey,
    queryFn: async ({ pageParam }): Promise<CollectionPage> => {
      const session = authProvider.getSession() ?? undefined;
      let json = await fetchResource(pageParam || url!, session);
      const totalItems: number | undefined = json.totalItems;
      const isPaginated = !!json.first || !!json.next;

      if (!pageParam && json.first) {
        const firstItems = json.first.orderedItems || json.first.items;
        if (!firstItems) {
          json = await fetchResource(getId(json.first)!, session);
        } else if (firstItems.length === 0 && json.first.next) {
          json = await fetchResource(getId(json.first.next)!, session);
        } else {
          json = json.first;
        }
      }

      const items = arrayOf(json.orderedItems || json.items);
      return {
        items,
        next: getId(json.next),
        totalItems: pageParam ? undefined : (totalItems ?? (isPaginated ? undefined : items.length))
      };
    },
    initialPageParam: '',
    getNextPageParam: lastPage => lastPage.next,
    enabled: !!url && !!webId,
    retry: false
  });

  const rawItems = useMemo(() => query.data?.pages.flatMap(page => page.items) ?? EMPTY, [query.data]);
  const totalItems = query.data?.pages[0]?.totalItems;

  const itemQueries = useQueries({
    queries: dereferenceItems
      ? rawItems
          .filter(item => typeof item === 'string')
          .map(uri => ({
            queryKey: ['resource', uri],
            queryFn: () => fetchResource(uri, authProvider.getSession() ?? undefined),
            // Activities never change
            staleTime: Infinity,
            retry: false
          }))
      : EMPTY
  });

  const loaded = useMemo(() => {
    const byUri = new Map<string, any>();
    itemQueries.forEach(q => q.data && byUri.set((q.data as any).id, q.data));
    return byUri;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemQueries.map(q => q.dataUpdatedAt).join()]);

  const items = useMemo(() => {
    const list = dereferenceItems
      ? rawItems.map(item => (typeof item === 'string' ? loaded.get(item) : item)).filter(Boolean)
      : rawItems;
    return filter ? list.filter(filter) : list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawItems, loaded, dereferenceItems]);

  const updateFirstPage = useCallback(
    (update: (page: CollectionPage) => CollectionPage) =>
      queryClient.setQueryData<InfiniteData<CollectionPage>>(
        queryKey,
        data => data && { ...data, pages: data.pages.map((page, i) => (i === 0 ? update(page) : page)) }
      ),
    [queryClient, queryKey]
  );

  // Several components may get the same notification, so both are idempotent
  const addItem = useCallback(
    (item: any) =>
      updateFirstPage(page =>
        page.items.some(i => getId(i) === getId(item))
          ? page
          : {
              ...page,
              items: [item, ...page.items],
              totalItems: page.totalItems === undefined ? undefined : page.totalItems + 1
            }
      ),
    [updateFirstPage]
  );

  const removeItem = useCallback(
    (item: any) =>
      updateFirstPage(page =>
        page.items.some(i => getId(i) === getId(item))
          ? {
              ...page,
              items: page.items.filter(i => getId(i) !== getId(item)),
              totalItems: page.totalItems === undefined ? undefined : page.totalItems - 1
            }
          : page
      ),
    [updateFirstPage]
  );

  const { refetch } = query;

  useEffect(() => {
    const session = authProvider.getSession();
    if (!liveUpdates || !url || !session) return;
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;

    subscribeToTopic(
      url,
      session,
      activity => {
        const id = getId(activity.object);
        if (!id) return;
        if (activity.type === 'Add') addItem(id);
        else if (activity.type === 'Remove') removeItem(id);
      },
      () => refetch()
    )
      .then(fn => (cancelled ? fn() : (unsubscribe = fn)))
      // Without notifications, the collection is still displayed
      .catch(() => undefined);

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [liveUpdates, url, webId, addItem, removeItem, refetch]);

  return {
    items,
    url,
    totalItems,
    error: query.error,
    isLoading: query.isLoading || itemQueries.some(q => q.isLoading),
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    refetch,
    addItem,
    removeItem
  };
};

export default useCollection;
