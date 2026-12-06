<script setup lang="ts">
import type { NekoBtTorrent } from '@/interfaces/api/models/NekoBtTorrent';
import type { Show } from '@/interfaces/api/models/Show';
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { SearchFilterDrawer } from '@/components/common/filter-drawer';
import { FloatingPagination } from '@/components/common/floating-pagination';
import { SearchToolbar } from '@/components/common/search-toolbar';
import { nekoBtSearchFilterDefinitions } from './filters/nekoBtSearchFilterDefinitions';
import { NEKOBT_URL } from './nekoBtUrl';
import NekoBtTable from './table/NekoBtTable.vue';
import TorrentSelectionActions from './TorrentSelectionActions.vue';
import { useNekoBtTorrentSearch } from './useNekoBtTorrentSearch';
import { useTorrentDownload } from './useTorrentDownload';

const props = defineProps<{
  /** The show torrents go into straight away, without the show picker; null to pick one each time. */
  targetShow: Show | null;
}>();

const isFilterDrawerVisible = ref<boolean>(false);
/** The checked torrents, which the Actions menu acts on. */
const selected = ref<NekoBtTorrent[]>([]);

const { searchInput, filters, activeFilterCount, clearFilters, sort, page, query, torrents, totalPages, isLoading } =
  useNekoBtTorrentSearch();
const { isCreating, downloadHint, pickShow, addToTargetShow, download } = useTorrentDownload(() => props.targetShow);
const { t } = useI18n();
</script>

<template>
  <!-- No sort menu: the table's column headers sort. -->
  <search-toolbar
    v-model:search="searchInput"
    :active-filter-count="activeFilterCount"
    :placeholder="t('torrents.nekobt.searchPlaceholder')"
    @click:filters="isFilterDrawerVisible = true"
  >
    <template #append>
      <v-btn
        :href="NEKOBT_URL"
        icon="mdi-open-in-new"
        rel="noopener"
        size="small"
        target="_blank"
        variant="tonal"
        v-tooltip:bottom="t('torrents.openSite', { site: 'nekoBT' })"
      />
    </template>
  </search-toolbar>

  <v-row>
    <v-col cols="12">
      <torrent-selection-actions v-model:selected="selected" :loading="isCreating" class="mb-4">
        <v-list-item
          :title="downloadHint"
          prepend-icon="mdi-download-box-outline"
          @click="void addToTargetShow(selected)"
          v-if="props.targetShow"
        />
        <v-list-item
          :title="props.targetShow ? t('torrents.addToOtherShow') : t('download.addToShow')"
          prepend-icon="mdi-movie-search-outline"
          @click="void pickShow(selected)"
        />
      </torrent-selection-actions>

      <neko-bt-table
        v-model:selected="selected"
        v-model:sort="sort"
        :is-filtered="activeFilterCount > 0"
        :is-pending="query.isPending.value"
        :loading="isLoading"
        :torrents="torrents"
      >
        <template #row-actions="{ torrent }">
          <v-btn
            :data-hint="downloadHint"
            :disabled="isCreating"
            icon="mdi-download-box-outline"
            size="small"
            variant="text"
            @click="void download([torrent])"
          />
        </template>
      </neko-bt-table>
    </v-col>
  </v-row>

  <floating-pagination v-model:page="page" :length="totalPages" class="mb-6" />

  <!-- nekoBT doesn't count its results, so the drawer's button shows none. -->
  <search-filter-drawer
    v-model:filters="filters"
    v-model:is-shown="isFilterDrawerVisible"
    :active-filter-count="activeFilterCount"
    :apply-text="t('torrents.showResults')"
    :definitions="nekoBtSearchFilterDefinitions"
    :is-loading="isLoading"
    :total-results="0"
    @clear="clearFilters"
  />
</template>
