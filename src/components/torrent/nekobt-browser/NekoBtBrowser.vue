<script setup lang="ts">
import type { TorrentTarget } from '@/interfaces/torrent/TorrentTarget';
import { useI18n } from 'vue-i18n';

import { FloatingPagination } from '@/components/common/floating-pagination';
import { TorrentBadge } from '@/components/torrent/torrent-badge';
import { TorrentBrowser } from '@/components/torrent/torrent-browser';
import { getNekoBtBadges } from './badges/getNekoBtBadges';
import { nekoBtSearchFilterDefinitions } from './filters/nekoBtSearchFilterDefinitions';
import NekoBtLanguageFlags from './language-flags/NekoBtLanguageFlags.vue';
import { nekoBtCountColumns } from './nekoBtCountColumns';
import { NEKOBT_URL } from './nekoBtUrl';
import { useNekoBtTorrentSearch } from './useNekoBtTorrentSearch';

const props = defineProps<{
  /** Where torrents go straight away, without the show picker; null to pick a show each time. */
  target: TorrentTarget | null;
}>();

const {
  searchInput,
  filters,
  activeFilterCount,
  clearFilters,
  sort,
  page,
  torrents,
  totalPages,
  mayHaveMorePages,
  isLoading,
} = useNekoBtTorrentSearch();
const { t } = useI18n();
</script>

<template>
  <!-- nekoBT doesn't count its results, so the filter drawer's button shows none. -->
  <torrent-browser
    v-model:filters="filters"
    v-model:search="searchInput"
    v-model:sort="sort"
    :active-filter-count="activeFilterCount"
    :count-columns="nekoBtCountColumns"
    :filter-definitions="nekoBtSearchFilterDefinitions"
    :is-loading="isLoading"
    :result-count="null"
    :search-placeholder="t('torrents.nekobt.searchPlaceholder')"
    :site-url="NEKOBT_URL"
    :target="props.target"
    :torrents="torrents"
    media-site="nekoBT"
    site-name="nekoBT"
    @clear:filters="clearFilters"
  >
    <template #details="{ torrent }">
      <div class="d-flex flex-wrap ga-2">
        <torrent-badge
          v-for="badge in getNekoBtBadges(torrent)"
          :color="badge.color"
          :text="t(badge.textKey)"
          :key="badge.key"
        />
      </div>

      <div class="d-flex flex-wrap align-center ga-4 text-medium-emphasis text-body-small">
        <span v-if="torrent.groups.length > 0">
          <i class="mdi mdi-account-group" />
          {{ torrent.groups.join(', ') }}
        </span>
        <span v-if="torrent.uploader && !torrent.groups.includes(torrent.uploader)">
          <i class="mdi mdi-account" /> {{ torrent.uploader }}
        </span>
        <neko-bt-language-flags
          :codes="torrent.audio_languages"
          icon="mdi-volume-high"
          v-if="torrent.audio_languages.length > 0"
        />
        <neko-bt-language-flags
          :codes="torrent.subtitle_languages"
          icon="mdi-subtitles-outline"
          v-if="torrent.subtitle_languages.length > 0"
        />
      </div>
    </template>
  </torrent-browser>

  <floating-pagination v-model:page="page" :has-more="mayHaveMorePages" :length="totalPages" class="mb-6" />
</template>
