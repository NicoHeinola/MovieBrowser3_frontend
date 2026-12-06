<script setup lang="ts">
import type { Show } from '@/interfaces/api/models/Show';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';

import { PageBackground } from '@/components/common/page-background';
import { PageContainer } from '@/components/common/page-container';
import { PageTabs, useRouteTab } from '@/components/common/page-tabs';
import { SideMenuLayout } from '@/components/common/side-menu-layout';
import { DownloadManager } from '@/components/download/download-manager';
import { NekoBtBadgeHelp, NekoBtBrowser } from '@/components/torrent/nekobt-browser';
import { NyaaSearch } from '@/components/torrent/nyaa-search';
import { PirateBayBrowser } from '@/components/torrent/piratebay-browser';
import { TorrentSite, TorrentSiteList } from '@/components/torrent/torrent-site-list';
import { useAPIQuery } from '@/composables/common/api/useAPIQuery';
import { useStoredTab } from '@/composables/common/tab/useStoredTab';
import { useActiveDownloadCount } from '@/composables/download/useActiveDownloadCount';
import { TORRENTS_TARGET_SHOW_PARAM } from '@/data/torrent/torrentsTargetShowParam';
import { ShowQueryKey } from '@/enums/show/showQueryKey';
import { showService } from '@/services/show/showService';
import { getQueryString } from '@/utils/common/route/getQueryString';
import TargetShowBanner from './TargetShowBanner.vue';

const route = useRoute();
const router = useRouter();
const { tab } = useRouteTab<'search' | 'downloads'>();
const { t } = useI18n();
const activeDownloadCount = useActiveDownloadCount();

/** The searched site. The last one used opens next time. */
const site = useStoredTab<TorrentSite>('torrentSite', Object.values(TorrentSite) as [TorrentSite, ...TorrentSite[]]);

/** The id of the show torrents go into, from the URL, such as the show editor's "Find torrents" sets; else null. */
const targetShowId = computed<number | null>(() => {
  const id = Number(getQueryString(route.query[TORRENTS_TARGET_SHOW_PARAM]));

  return Number.isInteger(id) && id > 0 ? id : null;
});

const targetShowQuery = useAPIQuery<Show>({
  queryKey: [ShowQueryKey.TorrentsTargetShow, targetShowId],
  queryFn: async () => await showService.get(targetShowId.value!),
  enabled: () => targetShowId.value !== null,
});

/** The show torrents go into, once loaded. A show that fails to load leaves the page as usual. */
const targetShow = computed<Show | null>(() =>
  targetShowId.value === null ? null : (targetShowQuery.data.value ?? null),
);

/**
 * Leaves show mode: the download buttons ask which show again.
 * @returns Nothing.
 */
const clearTargetShow = async (): Promise<void> => {
  await router.replace({ query: { ...route.query, [TORRENTS_TARGET_SHOW_PARAM]: undefined } });
};
</script>

<template>
  <page-background />

  <page-container class="mb-12">
    <page-tabs :badges="{ downloads: activeDownloadCount }" />

    <!-- Show mode belongs to the search: the Downloads tab lists every download as usual -->
    <target-show-banner
      :show="targetShow"
      class="mb-4"
      @clear="void clearTargetShow()"
      v-if="targetShow && tab === 'search'"
    />

    <side-menu-layout :title="t('torrents.sites')" v-show="tab === 'search'">
      <template #menu>
        <torrent-site-list v-model="site" />
      </template>

      <!--
        The sites share one search term, the URL's `q`: each reads it when it opens and writes it as you type, so a
        search carries over when you switch sites.
      -->
      <neko-bt-browser :target-show="targetShow" v-if="site === TorrentSite.NekoBt" />
      <pirate-bay-browser :target-show="targetShow" v-else-if="site === TorrentSite.PirateBay" />
      <nyaa-search v-else />

      <!-- What the badges in nekoBT's results mean. -->
      <template #aside v-if="site === TorrentSite.NekoBt">
        <neko-bt-badge-help />
      </template>
    </side-menu-layout>

    <!-- Mounted only while open: the list polls while a download moves, and reads fresh on each open. -->
    <download-manager v-if="tab === 'downloads'" />
  </page-container>
</template>
