<script setup lang="ts">
import type { TorrentTarget } from '@/interfaces/torrent/TorrentTarget';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { TorrentBadge } from '@/components/torrent/torrent-badge';
import { TorrentBrowser } from '@/components/torrent/torrent-browser';
import { PirateBayUploaderStatus } from '@/enums/torrent/PirateBayUploaderStatus';
import { pirateBaySearchFilterDefinitions } from './filters/pirateBaySearchFilterDefinitions';
import { PIRATEBAY_BADGE_STYLES } from './pirateBayBadgeStyles';
import { pirateBayCountColumns } from './pirateBayCountColumns';
import { PIRATEBAY_MAX_RESULTS } from './pirateBayMaxResults';
import { PIRATEBAY_URL } from './pirateBayUrl';
import { usePirateBayTorrentSearch } from './usePirateBayTorrentSearch';

const props = defineProps<{
  /** Where torrents go straight away, without the show picker; null to pick a show each time. */
  target: TorrentTarget | null;
}>();

const { searchInput, filters, activeFilterCount, clearFilters, sort, query, torrents, isLoading } =
  usePirateBayTorrentSearch();
const { t } = useI18n();

/** How many results the list has, and that the site sends no more than its cap. */
const resultCountText = computed<string>(() => {
  const count = torrents.value.length;

  return t('torrents.piratebay.resultCount', { count, max: PIRATEBAY_MAX_RESULTS }, count);
});
</script>

<template>
  <!-- The site sends one complete list, so its length is the result count. -->
  <torrent-browser
    v-model:filters="filters"
    v-model:search="searchInput"
    v-model:sort="sort"
    :active-filter-count="activeFilterCount"
    :count-columns="pirateBayCountColumns"
    :filter-definitions="pirateBaySearchFilterDefinitions"
    :is-loading="isLoading"
    :is-pending="query.isPending.value"
    :result-count="torrents.length"
    :search-placeholder="t('torrents.piratebay.searchPlaceholder')"
    :site-url="PIRATEBAY_URL"
    :target="props.target"
    :torrents="torrents"
    media-site="IMDb"
    site-name="The Pirate Bay"
    @clear:filters="clearFilters"
  >
    <template #footer v-if="torrents.length > 0">
      <div class="text-medium-emphasis text-body-small mt-4">
        {{ resultCountText }}
      </div>
    </template>

    <template #details="{ torrent }">
      <div class="d-flex flex-wrap align-center ga-4 text-medium-emphasis text-body-small">
        <torrent-badge :color="PIRATEBAY_BADGE_STYLES.kindColor" :text="t(`torrents.piratebay.kind.${torrent.kind}`)" />
        <span v-if="torrent.uploader"> <i class="mdi mdi-account" /> {{ torrent.uploader }} </span>
        <torrent-badge
          :color="PIRATEBAY_BADGE_STYLES.uploaderStatusColors[torrent.uploader_status]"
          :text="t(`torrents.piratebay.uploaderStatus.${torrent.uploader_status}`)"
          v-if="torrent.uploader_status && torrent.uploader_status !== PirateBayUploaderStatus.Member"
        />
      </div>
    </template>
  </torrent-browser>
</template>
