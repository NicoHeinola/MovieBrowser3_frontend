import type { Show } from '@/interfaces/api/models/Show';
import type { Ref } from 'vue';
import { useQueryClient } from '@tanstack/vue-query';

import { useDrawerItem } from '@/composables/common/drawer/useDrawerItem';
import { ShowQueryKey } from '@/enums/show/showQueryKey';
import { showService } from '@/services/show/showService';
import { getQueryKeyFilter } from '@/utils/common/query/getQueryKeyFilter';
import { findShow } from './findShow';

/**
 * Reads the drawer's show from the query cache by id, so every cache patch, such as new watch progress, reaches it.
 * A show already held by a cached list opens without a request; any other show is fetched while the previous one stays,
 * and a show that fails to load hands the drawer back to the previous one.
 * @param showId - The id of the shown show, or null for none; reset to the last loaded id when a show fails to load.
 * @param isShown - Whether the drawer is open; a closed drawer never fetches.
 * @returns The shown show and whether a newly picked show is still loading.
 */
export const useSelectedShow = (showId: Ref<number | null>, isShown: Readonly<Ref<boolean>>) => {
  const queryClient = useQueryClient();

  /**
   * Looks the show up in the cached show queries, so opening it needs no request.
   * @returns The cached show and when its query was fetched, or undefined when no cached query holds it.
   */
  const findCachedShow = (): { show: Show; updatedAt: number } | undefined => {
    if (showId.value === null) {
      return undefined;
    }

    for (const query of queryClient.getQueryCache().findAll(getQueryKeyFilter(ShowQueryKey))) {
      const show = findShow(query.state.data, showId.value);
      if (show) {
        return { show, updatedAt: query.state.dataUpdatedAt };
      }
    }

    return undefined;
  };

  const { item: show, isSwitching: isSwitchingShow } = useDrawerItem<number, Show>({
    id: showId,
    isShown,
    getQueryKey: (id) => [ShowQueryKey.SelectedShow, id],
    fetch: async (id) => await showService.get(id),
    initialData: () => findCachedShow()?.show,
    // The copy is as old as the list it came from, so it refetches once that list would
    initialDataUpdatedAt: () => findCachedShow()?.updatedAt,
  });

  return {
    isSwitchingShow,
    show,
  };
};
