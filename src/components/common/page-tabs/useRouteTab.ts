import type { PageTab } from '@/interfaces/common/navigation/PageTab';
import type { WritableComputedRef } from 'vue';

import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

/** What `useRouteTab` returns. */
export interface RouteTab<T extends string> {
  /** The open tab, for `v-model`. */
  tab: WritableComputedRef<T>;
  /** Every tab of the page, the default first. */
  tabs: PageTab[];
}

/**
 * The open tab of a page whose route lists its tabs in `meta.tabs`. The tab is in the URL path, so links, reloads and
 * Back open the same tab. A URL without a tab opens the first one.
 * @returns The open tab and every tab of the page.
 */
export const useRouteTab = <T extends string = string>(): RouteTab<T> => {
  const route = useRoute();
  const router = useRouter();
  // Read once: while the page leaves, the route is already the next page's, which has other tabs or none.
  const tabs = route.meta.tabs ?? [];

  const tab = computed<T>({
    get: () => {
      const param = route.params.tab;
      const value = typeof param === 'string' ? param : '';

      return (tabs.find((pageTab) => pageTab.value === value) ?? tabs[0])?.value as T;
    },
    set: (value) => {
      // The default tab has no URL segment, so every tab has one URL. The query stays, so a search survives a switch.
      void router.replace({
        params: { ...route.params, tab: value === tabs[0]?.value ? '' : value },
        query: route.query,
      });
    },
  });

  return {
    tab,
    tabs,
  };
};
