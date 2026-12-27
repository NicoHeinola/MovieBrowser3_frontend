<script setup lang="ts">
import type { CinemetaType } from '@/enums/discover/CinemetaType';

import { useI18n } from 'vue-i18n';
import { DiscoverBrowser } from '@/components/discover/discover-browser';
import { useCinemetaDiscoverDrawer } from './useCinemetaDiscoverDrawer';
import { useCinemetaDiscoverSearch } from './useCinemetaDiscoverSearch';

const props = defineProps<{
  /** Whether the tab lists series or movies. Read once: each tab mounts its own copy. */
  type: CinemetaType;
}>();

const {
  searchInput,
  filters,
  activeFilterCount,
  clearFilters,
  sort,
  sortOptions,
  filterDefinitions,
  page,
  shows,
  pageSize,
  totalPages,
  mayHaveMorePages,
  isLoading,
  gridStyle,
  isGridShown,
  openRowGrid,
  openRows,
  rows,
  rowShows,
  isRowsLoading,
} = useCinemetaDiscoverSearch(props.type);
const { isDrawerShown, shownShow, details, isSwitchingShow, openShow } = useCinemetaDiscoverDrawer(props.type);
const { t } = useI18n();
</script>

<template>
  <discover-browser
    v-model:drawer-shown="isDrawerShown"
    v-model:filters="filters"
    v-model:page="page"
    v-model:search="searchInput"
    v-model:sort="sort"
    :active-filter-count="activeFilterCount"
    :details="details"
    :drawer-show="shownShow"
    :filter-definitions="filterDefinitions"
    :grid-style="gridStyle"
    :is-grid-shown="isGridShown"
    :is-loading="isLoading"
    :is-rows-loading="isRowsLoading"
    :is-switching-show="isSwitchingShow"
    :may-have-more-pages="mayHaveMorePages"
    :page-size="pageSize"
    :row-shows="rowShows"
    :rows="rows"
    :search-placeholder="t(`discover.search.${props.type}`)"
    :shows="shows"
    :sort-options="sortOptions"
    :total-pages="totalPages"
    @clear:filters="clearFilters"
    @click:back="openRows"
    @click:see-all="openRowGrid"
    @click:show="openShow"
  />
</template>
