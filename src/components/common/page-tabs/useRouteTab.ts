import type { PageTab } from '@/interfaces/common/navigation/PageTab';
import type { WritableComputedRef } from 'vue';

import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { getTabParam } from '@/utils/common/route/getTabParam';

/** What `useRouteTab` returns. */
export interface RouteTab<T extends string> {
  /** The open tab, for `v-model`. */
  tab: WritableComputedRef<T>;
  /** Every tab of the page, the default first. */
  tabs: PageTab[];
}

/** How `useRouteTab` switches tabs. */
export interface RouteTabOptions {
  /**
   * Drops the URL query on a switch, for tabs whose searches share no params, such as Discover's. By default the query
   * stays, so a search survives a switch.
   */
  clearsQuery?: boolean;
}

/**
 * The open tab of a page whose route lists its tabs in `meta.tabs`. The tab is in the URL path, so links, reloads and
 * Back open the same tab. A URL without a tab opens the first one.
 * @param options - How a switch treats the URL query.
 * @returns The open tab and every tab of the page.
 */
export const useRouteTab = <T extends string = string>(options: RouteTabOptions = {}): RouteTab<T> => {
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
      void router.replace({
        params: { ...route.params, tab: getTabParam(tabs, value) },
        query: options.clearsQuery ? {} : route.query,
      });
    },
  });

  return {
    tab,
    tabs,
  };
};
