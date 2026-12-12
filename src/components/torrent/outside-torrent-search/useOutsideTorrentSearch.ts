import type { OutsideTorrentSearchSettings } from './OutsideTorrentSearchSettings';
import type { OutsideTorrentSite } from './OutsideTorrentSite';
import type { OutsideTorrentSiteMirror } from './OutsideTorrentSiteMirror';
import type { SearchFilterDefinition } from '@/interfaces/common/search/SearchFilterDefinition';

import { useLocalStorage, watchDebounced } from '@vueuse/core';
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { SearchFilterType } from '@/enums/common/search/SearchFilterType';
import { createSearchFilters } from '@/utils/common/filter/createSearchFilters';
import { getQueryString } from '@/utils/common/route/getQueryString';
import { getDefaultOutsideTorrentSearchSettings } from './getDefaultOutsideTorrentSearchSettings';
import { getValidOutsideTorrentSearchSettings } from './getValidOutsideTorrentSearchSettings';
import { useOutsideTorrentFilterOptions } from './useOutsideTorrentFilterOptions';

/**
 * The search of a torrent site that the app can't read, such as nyaa or 1337x. Instead of listing results, it opens
 * the search on one of the site's mirrors in a new tab. The search term is the URL's `q`, which the other torrent
 * sites use too, so it carries over between sites and survives a reload. The mirror, sort and filters are remembered
 * in this browser, per site. A filter whose default isn't its empty value counts as active from the start, since
 * clearing it searches more.
 *
 * @param site - The site.
 * @returns The search term, the remembered `settings`, the filter drawer's `filterDefinitions`, the picked `mirror`,
 * the active filter count, `clearFilters`, `openSearch` and `openMirror`.
 */
export const useOutsideTorrentSearch = (site: OutsideTorrentSite) => {
  const route = useRoute();
  const router = useRouter();

  const search = ref<string>(getQueryString(route.query.q) ?? '');

  const settings = useLocalStorage<OutsideTorrentSearchSettings>(
    site.storageKey,
    getDefaultOutsideTorrentSearchSettings(site),
    // Each stored field is checked, nested filters too: a missing or no longer offered one gets its default
    { mergeDefaults: (stored) => getValidOutsideTorrentSearchSettings(stored, site) },
  );

  /**
   * The filter drawer's definitions: each site filter is a choice. The `api` param is unused, because the site's own
   * `getSearchUrl` reads the picked values.
   */
  const filterDefinitions: SearchFilterDefinition[] = site.filters.map((filter) => ({
    key: filter.key,
    type: SearchFilterType.Choice,
    param: filter.key,
    title: filter.titleKey,
    api: filter.key,
    emptyValue: filter.emptyValue,
    useOptions: () => useOutsideTorrentFilterOptions(filter.options),
  }));

  const { createEmptyFilters, countActiveFilters } = createSearchFilters<Record<string, string>>(
    filterDefinitions,
    'q',
  );

  /** The picked mirror; the stored host is always a listed one, the first one is only a fallback for the type. */
  const mirror = computed<OutsideTorrentSiteMirror>(
    () => site.mirrors.find((candidate) => candidate.host === settings.value.mirror) ?? site.mirrors[0],
  );

  const activeFilterCount = computed<number>(() => countActiveFilters(settings.value.filters));

  /**
   * Opens a page of the site in a new tab, where the browser gets past the site's Cloudflare check.
   * @param url - The page.
   * @returns void
   */
  const openInNewTab = (url: string): void => {
    window.open(url, '_blank', 'noopener');
  };

  /**
   * Opens the search on the picked mirror.
   * @returns void
   */
  const openSearch = (): void => {
    const term = (search.value ?? '').trim();
    openInNewTab(site.getSearchUrl(mirror.value.url, term, settings.value.filters, settings.value.sort));
  };

  /**
   * Opens a mirror's home page without picking it.
   * @param mirrorToOpen - The mirror.
   * @returns void
   */
  const openMirror = (mirrorToOpen: OutsideTorrentSiteMirror): void => {
    openInNewTab(mirrorToOpen.url);
  };

  /**
   * Picks each filter's empty value, which searches the most.
   * @returns void
   */
  const clearFilters = (): void => {
    settings.value.filters = createEmptyFilters();
  };

  watchDebounced(
    search,
    (value) => {
      const term = (value ?? '').trim();
      if (term === (getQueryString(route.query.q) ?? '')) {
        return;
      }

      // A new term starts the other tabs' searches over, so their page number goes too
      void router.replace({ query: { ...route.query, q: term || undefined, page: undefined } });
    },
    { debounce: 300 },
  );

  return { search, settings, filterDefinitions, mirror, activeFilterCount, clearFilters, openSearch, openMirror };
};
