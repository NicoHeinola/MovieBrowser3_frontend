<script setup lang="ts">
import { useI18n } from 'vue-i18n';

import { PageBackground } from '@/components/common/page-background';
import { PageContainer } from '@/components/common/page-container';
import { PageTabs, useRouteTab } from '@/components/common/page-tabs';
import { SideMenuLayout } from '@/components/common/side-menu-layout';
import { DownloadManager } from '@/components/download/download-manager';
import { NekoBtBadgeHelp, NekoBtBrowser } from '@/components/torrent/nekobt-browser';
import { OutsideTorrentSearch } from '@/components/torrent/outside-torrent-search';
import { PirateBayBrowser } from '@/components/torrent/piratebay-browser';
import { TorrentSiteList } from '@/components/torrent/torrent-site-list';
import { useActiveDownloadCount } from '@/composables/download/useActiveDownloadCount';
import { TorrentSite } from '@/enums/torrent/TorrentSite';
import TargetShowBanner from './TargetShowBanner.vue';
import { useTorrentsSite } from './useTorrentsSite';
import { useTorrentsTarget } from './useTorrentsTarget';

const { tab } = useRouteTab<'search' | 'downloads'>();
const { t } = useI18n();
const activeDownloadCount = useActiveDownloadCount();

/** The searched site. A link can name it, else the last picked one opens. */
const site = useTorrentsSite();

const { target, clearTarget } = useTorrentsTarget();
</script>

<template>
  <page-background />

  <page-container class="mb-12">
    <page-tabs :badges="{ downloads: activeDownloadCount }" />

    <!-- Show mode belongs to the search: the Downloads tab lists every download as usual -->
    <target-show-banner :target="target" class="mb-4" @clear="void clearTarget()" v-if="target && tab === 'search'" />

    <side-menu-layout :title="t('torrents.sites')" v-show="tab === 'search'">
      <template #menu>
        <torrent-site-list v-model="site" />
      </template>

      <!--
        The sites share one search term, the URL's `q`: each reads it when it opens and writes it as you type, so a
        search carries over when you switch sites.
      -->
      <neko-bt-browser :target="target" v-if="site === TorrentSite.NekoBt" />
      <pirate-bay-browser :target="target" v-else-if="site === TorrentSite.PirateBay" />
      <!-- Keyed by site: each site keeps its own mirror, sort and filters. -->
      <outside-torrent-search :site="site" :key="site" v-else />

      <!-- What the badges in nekoBT's results mean. -->
      <template #aside v-if="site === TorrentSite.NekoBt">
        <neko-bt-badge-help />
      </template>
    </side-menu-layout>

    <!-- Mounted only while open: the list polls while a download moves, and reads fresh on each open. -->
    <download-manager v-if="tab === 'downloads'" />
  </page-container>
</template>
