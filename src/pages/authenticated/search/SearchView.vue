<script setup lang="ts">
import type { Show } from '@/interfaces/api/models/Show';
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { SearchFilterDrawer } from '@/components/common/filter-drawer';
import { FloatingPagination } from '@/components/common/floating-pagination';
import { MediaGridSkeleton } from '@/components/common/media-grid';
import { PageBackground } from '@/components/common/page-background';
import { PageContainer } from '@/components/common/page-container';
import { ResultCount } from '@/components/common/result-count';
import { SearchToolbar } from '@/components/common/search-toolbar';
import { ShowGrid } from '@/components/show/show-grid';
import { useShowSearch } from '@/composables/show/useShowSearch';
import { showSearchFilterDefinitions } from '@/data/show/showSearchFilterDefinitions';
import { showSortOptions } from '@/data/show/showSortOptions';
import { ShowQueryKey } from '@/enums/show/showQueryKey';
import { useShowDrawerStore } from '@/stores/show/useShowDrawerStore';
import { MEDIA_GRID_CARD_SIZE } from '@/utils/common/media-grid/mediaGridCardSize';
import { WATCHED_SHOW_STATUSES } from '@/utils/show/watch-status/watchedShowStatuses';

const { t } = useI18n();
const showDrawerStore = useShowDrawerStore();

const isFilterDrawerVisible = ref<boolean>(false);

const {
  searchInput,
  filters,
  activeFilterCount,
  clearFilters,
  sort,
  page,
  shows,
  pageSize,
  gridStyle,
  totalPages,
  totalResults,
  isLoading,
} = useShowSearch(ShowQueryKey.SearchShows, { watchStatus: { included: [], excluded: WATCHED_SHOW_STATUSES } });
</script>

<template>
  <page-background />

  <page-container class="mb-12">
    <search-toolbar
      v-model:search="searchInput"
      v-model:sort="sort"
      :active-filter-count="activeFilterCount"
      :placeholder="t('shows.searchPlaceholder')"
      :sort-options="showSortOptions"
      @click:filters="isFilterDrawerVisible = true"
    />

    <result-count :count="totalResults" :loading="isLoading" v-if="isLoading || shows.length > 0" />

    <media-grid-skeleton :count="pageSize" :grid-style="gridStyle" v-if="isLoading" />

    <template v-else>
      <v-row justify="center" v-if="shows.length > 0">
        <v-col class="d-flex justify-center" cols="12">
          <show-grid
            :card-height="MEDIA_GRID_CARD_SIZE.height"
            :card-width="MEDIA_GRID_CARD_SIZE.width"
            :shows="shows"
            :style="gridStyle"
            class="d-flex justify-center flex-0-0"
            @click:show="(show: Show) => showDrawerStore.open(show.id)"
          />
        </v-col>
      </v-row>

      <v-row justify="center" v-else>
        <v-col class="d-flex justify-center" cols="12">
          <v-alert class="flex-0-1" type="info" v-if="activeFilterCount > 0">
            {{ t('shows.noMatch') }}
            <template #append>
              <v-btn color="info" size="small" variant="text" @click="clearFilters">{{
                t('common.clearFilters')
              }}</v-btn>
            </template>
          </v-alert>
          <v-alert class="flex-0-1" type="info" v-else> {{ t('shows.none') }} </v-alert>
        </v-col>
      </v-row>
    </template>
  </page-container>

  <floating-pagination v-model:page="page" :length="totalPages" class="mb-6" />

  <search-filter-drawer
    v-model:filters="filters"
    v-model:is-shown="isFilterDrawerVisible"
    :active-filter-count="activeFilterCount"
    :definitions="showSearchFilterDefinitions"
    :is-loading="isLoading"
    :total-results="totalResults"
    @clear="clearFilters"
  />
</template>
