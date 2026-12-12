import type { Ref } from 'vue';
import { keepPreviousData } from '@tanstack/vue-query';
import { computed, ref, watch } from 'vue';

import { useAPIQuery } from '@/composables/common/api/useAPIQuery';

/** How a drawer reads the item it shows. */
export interface DrawerItemOptions<TId, TItem> {
  /** The shown item's id, or null for none. It is reset to the last loaded id when an item fails to load. */
  id: Ref<TId | null>;
  /** Whether the drawer is open. A closed drawer never fetches. */
  isShown: Readonly<Ref<boolean>>;
  /**
   * The query key of one item.
   * @param id - The item's id.
   */
  getQueryKey: (id: TId | null) => readonly [string, ...unknown[]];
  /**
   * Fetches one item.
   * @param id - The item's id.
   */
  fetch: (id: TId) => Promise<TItem>;
  /** A copy the drawer can show at once, such as one from a cached list, or undefined to fetch. */
  initialData?: () => TItem | undefined;
  /** When the copy from `initialData` was fetched, so it refetches once it is stale. */
  initialDataUpdatedAt?: () => number | undefined;
}

/**
 * Reads the item a drawer shows. An item picked inside the open drawer is fetched while the previous one stays on
 * screen, and an item that fails to load hands the drawer back to the previous one. An item opened in a closed drawer
 * shows nothing until it loads, so the drawer never opens on the last item it showed.
 * @param options - The drawer's id and open state, and how to read one item.
 * @returns The shown item, and whether a newly picked item is still loading.
 */
export const useDrawerItem = <TId, TItem>(options: DrawerItemOptions<TId, TItem>) => {
  /** The id of the last item that loaded, so a failed switch can return to it. */
  let loadedId: TId | null = null;
  /** Whether the shown id was picked while the drawer was closed, so the previous item must not stand in for it. */
  const isOpenedFresh = ref<boolean>(false);

  watch(
    options.id,
    () => {
      isOpenedFresh.value = !options.isShown.value;
    },
    // Sync: openers set the id before they open the drawer, and a later check would see it open already
    { flush: 'sync' },
  );

  const query = useAPIQuery<TItem>({
    queryKey: computed<readonly [string, ...unknown[]]>(() => options.getQueryKey(options.id.value)),
    queryFn: async () => await options.fetch(options.id.value as TId),
    enabled: computed<boolean>(() => options.isShown.value && options.id.value !== null),
    initialData: options.initialData,
    initialDataUpdatedAt: options.initialDataUpdatedAt,
    placeholderData: keepPreviousData,
  });

  const isSwitching = computed<boolean>(() => query.isPlaceholderData.value && !isOpenedFresh.value);
  const item = computed<TItem | null>(() => {
    // Placeholder data belongs to the previous id, which only a switch inside the open drawer may show
    if (options.id.value === null || (query.isPlaceholderData.value && isOpenedFresh.value)) {
      return null;
    }

    return query.data.value ?? null;
  });

  watch(
    item,
    () => {
      // Only real data counts as loaded: placeholder data still belongs to the previous id
      if (item.value && !query.isPlaceholderData.value) {
        loadedId = options.id.value;
      }
    },
    { immediate: true },
  );

  watch(
    () => query.isError.value,
    (isError) => {
      // The previous item is kept only while loading, so after an error the drawer would otherwise go blank
      if (isError && loadedId !== null && loadedId !== options.id.value) {
        options.id.value = loadedId;
      }
    },
  );

  return {
    item,
    isSwitching,
  };
};
