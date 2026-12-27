<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { DiscoverBrowser } from '@/components/discover/discover-browser';
import { aniListSortOptions } from './aniListSortOptions';
import { aniListDiscoverSearchFilterDefinitions } from './filters/aniListDiscoverSearchFilterDefinitions';
import { useAniListDiscoverDrawer } from './useAniListDiscoverDrawer';
import { useAniListDiscoverSearch } from './useAniListDiscoverSearch';

const {
  searchInput,
  filters,
  activeFilterCount,
  clearFilters,
  sort,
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
} = useAniListDiscoverSearch();
const { isDrawerShown, shownShow, details, isSwitchingShow, openShow } = useAniListDiscoverDrawer();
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
    :filter-definitions="aniListDiscoverSearchFilterDefinitions"
    :grid-style="gridStyle"
    :is-grid-shown="isGridShown"
    :is-loading="isLoading"
    :is-rows-loading="isRowsLoading"
    :is-switching-show="isSwitchingShow"
    :may-have-more-pages="mayHaveMorePages"
    :page-size="pageSize"
    :row-shows="rowShows"
    :rows="rows"
    :search-placeholder="t('discover.search.anime')"
    :shows="shows"
    :sort-options="aniListSortOptions"
    :total-pages="totalPages"
    @clear:filters="clearFilters"
    @click:back="openRows"
    @click:see-all="openRowGrid"
    @click:show="openShow"
  />
</template>
