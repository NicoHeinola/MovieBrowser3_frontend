import type { WritableComputedRef } from 'vue';

import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { useStoredTab } from '@/composables/common/tab/useStoredTab';
import { TORRENTS_SITE_PARAM } from '@/data/torrent/torrentsSiteParam';
import { TorrentSite } from '@/enums/torrent/TorrentSite';
import { getQueryString } from '@/utils/common/route/getQueryString';

/**
 * The site the Torrents page searches. A site in the URL wins, so a link can name one. Else the last picked site opens.
 * @returns The site, for `v-model`. A pick goes into the URL and is kept for next time.
 */
export const useTorrentsSite = (): WritableComputedRef<TorrentSite> => {
  const route = useRoute();
  const router = useRouter();
  /** Every site, the default first. */
  const sites = Object.values(TorrentSite) as [TorrentSite, ...TorrentSite[]];
  /** The last picked site, kept in this browser. */
  const storedSite = useStoredTab<TorrentSite>('torrentSite', sites);

  return computed<TorrentSite>({
    get: () => {
      const linkedSite = getQueryString(route.query[TORRENTS_SITE_PARAM]);

      return sites.find((site) => site === linkedSite) ?? storedSite.value;
    },
    set: (site) => {
      storedSite.value = site;

      void router.replace({ query: { ...route.query, [TORRENTS_SITE_PARAM]: site } });
    },
  });
};
