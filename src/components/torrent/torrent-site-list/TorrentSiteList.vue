<script setup lang="ts">
import { useI18n } from 'vue-i18n';

import { TorrentSite } from '@/enums/torrent/TorrentSite';
import { TORRENT_SITE_DETAILS } from './torrentSiteDetails';

/** The picked site. */
const site = defineModel<TorrentSite>({ required: true });

const { t } = useI18n();
</script>

<template>
  <!-- The items of a side menu: the layout around them draws the list. -->
  <v-list-item
    v-for="value in Object.values(TorrentSite)"
    :active="site === value"
    :prepend-icon="TORRENT_SITE_DETAILS[value].icon"
    :subtitle="t(TORRENT_SITE_DETAILS[value].contentKey)"
    :title="TORRENT_SITE_DETAILS[value].title"
    rounded="lg"
    @click="site = value"
    :key="value"
  >
    <template #append v-if="TORRENT_SITE_DETAILS[value].opensOutside">
      <v-icon
        class="text-medium-emphasis"
        icon="mdi-open-in-new"
        size="small"
        v-tooltip:bottom="t('torrents.opensOnSite')"
      />
    </template>
  </v-list-item>
</template>
