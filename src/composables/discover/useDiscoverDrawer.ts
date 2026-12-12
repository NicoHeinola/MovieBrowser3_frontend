import type { DiscoverDetails } from '@/interfaces/discover/DiscoverDetails';
import type { DiscoverShow } from '@/interfaces/discover/DiscoverShow';
import { computed, ref } from 'vue';

import { useDrawerItem } from '@/composables/common/drawer/useDrawerItem';

/** How a discover tab reads a title's details for its drawer. */
export interface DiscoverDrawerOptions {
  /** Query key of the details. A source adds the parts that tell its tabs apart, such as the type. */
  queryKey: readonly [string, ...unknown[]];
  /**
   * Fetches one title's details.
   * @param sourceId - The title's id in its source.
   */
  getDetails: (sourceId: string) => Promise<DiscoverDetails>;
}

/**
 * The drawer of a discover tab: which title it shows, and that title's details. A newly picked title loads while the
 * previous one stays, and a title that fails to load hands the drawer back to the previous one.
 * @param options - The source's query key and details call.
 * @returns The drawer's open state and title, the title's details, and `openShow`.
 */
export const useDiscoverDrawer = (options: DiscoverDrawerOptions) => {
  /** The title in the drawer. It outlives closing, so the content stays up while the drawer slides out. */
  const selectedShow = ref<DiscoverShow | null>(null);
  const isDrawerShown = ref<boolean>(false);

  const { item: details, isSwitching: isSwitchingShow } = useDrawerItem<DiscoverShow, DiscoverDetails>({
    id: selectedShow,
    isShown: isDrawerShown,
    getQueryKey: (show) => [...options.queryKey, show?.sourceId ?? null],
    fetch: async (show) => await options.getDetails(show.sourceId),
  });

  /**
   * Opens a title in the drawer, or switches the open drawer to it, such as for a related title.
   * @param show - The title.
   * @returns void
   */
  const openShow = (show: DiscoverShow): void => {
    selectedShow.value = show;
    isDrawerShown.value = true;
  };

  return {
    isDrawerShown,
    // The details' own title while they show, so a switch doesn't put the new name over the previous description
    shownShow: computed<DiscoverShow | null>(() => details.value?.show ?? selectedShow.value),
    details,
    isSwitchingShow,
    openShow,
  };
};
