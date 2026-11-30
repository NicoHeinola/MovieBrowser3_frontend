<script setup lang="ts">
import type { Component } from 'vue';
import { useI18n } from 'vue-i18n';

import { PageBackground } from '@/components/common/page-background';
import { PageContainer } from '@/components/common/page-container';
import { PageTabs, useRouteTab } from '@/components/common/page-tabs';
import { SideMenuLayout } from '@/components/common/side-menu-layout';
import { DownloadManager } from '@/components/download/download-manager';
import { NekoBtBadgeHelp, NekoBtBrowser } from '@/components/torrent/nekobt-browser';
import { NyaaSearch } from '@/components/torrent/nyaa-search';
import { TorrentSite, TorrentSiteList } from '@/components/torrent/torrent-site-list';
import { useStoredTab } from '@/composables/common/tab/useStoredTab';
import { useActiveDownloadCount } from '@/composables/download/useActiveDownloadCount';

const { tab } = useRouteTab<'search' | 'downloads'>();
const { t } = useI18n();
const activeDownloadCount = useActiveDownloadCount();

/** Each site's search. Each has its own filters and sorts. */
const SITE_SEARCHES: Record<TorrentSite, Component> = {
  [TorrentSite.NekoBt]: NekoBtBrowser,
  [TorrentSite.Nyaa]: NyaaSearch,
};

/** The searched site. The last one used opens next time. */
const site = useStoredTab<TorrentSite>('torrentSite', Object.values(TorrentSite) as [TorrentSite, ...TorrentSite[]]);
</script>

<template>
  <page-background />

  <page-container class="mb-12">
    <page-tabs :badges="{ downloads: activeDownloadCount }" />

    <side-menu-layout :title="t('torrents.sites')" v-show="tab === 'search'">
      <template #menu>
        <torrent-site-list v-model="site" />
      </template>

      <!--
        The sites share one search term, the URL's `q`: each reads it when it opens and writes it as you type, so a
        search carries over when you switch sites.
      -->
      <component :is="SITE_SEARCHES[site]" />

      <!-- What the badges in nekoBT's results mean. -->
      <template #aside v-if="site === TorrentSite.NekoBt">
        <neko-bt-badge-help />
      </template>
    </side-menu-layout>

    <!-- Mounted only while open: the list polls while a download moves, and reads fresh on each open. -->
    <download-manager v-if="tab === 'downloads'" />
  </page-container>
</template>
