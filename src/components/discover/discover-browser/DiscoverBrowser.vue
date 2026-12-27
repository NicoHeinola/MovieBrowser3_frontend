<script setup lang="ts" generic="TFilters extends Record<keyof TFilters, SearchFilterValue>">
import type { SearchFilterDefinition } from '@/interfaces/common/search/SearchFilterDefinition';
import type { SearchFilterValue } from '@/interfaces/common/search/SearchFilterValue';
import type { SortOption } from '@/interfaces/common/search/SortOption';
import type { DiscoverDetails } from '@/interfaces/discover/DiscoverDetails';
import type { DiscoverRow } from '@/interfaces/discover/DiscoverRow';
import type { DiscoverShow } from '@/interfaces/discover/DiscoverShow';
import type { StyleValue } from 'vue';

import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { SearchFilterDrawer } from '@/components/common/filter-drawer';
import { FloatingPagination } from '@/components/common/floating-pagination';
import { MediaGrid, MediaGridSkeleton } from '@/components/common/media-grid';
import { SearchToolbar } from '@/components/common/search-toolbar';
import { MEDIA_GRID_CARD_SIZE } from '@/utils/common/media-grid/mediaGridCardSize';
import DiscoverCard from './DiscoverCard.vue';
import DiscoverDrawer from './DiscoverDrawer.vue';
import DiscoverRows from './DiscoverRows.vue';

const props = withDefaults(
  defineProps<{
    searchPlaceholder: string;
    /** The sort menu's choices. Leave it out to hide the menu, such as while a source can't sort a search. */
    sortOptions?: SortOption[];
    filterDefinitions: SearchFilterDefinition<keyof TFilters & string>[];
    activeFilterCount: number;
    rows: DiscoverRow<TFilters>[];
    /** Each row's shows, in the order of `rows`. */
    rowShows: DiscoverShow[][];
    isRowsLoading: boolean;
    /** Shows the grid with pages in place of the rows. */
    isGridShown: boolean;
    /** The grid's page of shows. */
    shows: DiscoverShow[];
    /** Shows the grid's skeleton while a search, sort or page loads. */
    isLoading: boolean;
    /** The pages known so far: the source doesn't count its titles. */
    totalPages: number;
    /** Whether pages past `totalPages` may exist. */
    mayHaveMorePages: boolean;
    /** How many shows a page holds, for the skeleton. */
    pageSize: number;
    /** Size of the grid, which its skeleton shares. */
    gridStyle: StyleValue;
    /** The title in the drawer. */
    drawerShow: DiscoverShow | null;
    /** The drawer title's details, or null until the first title loads. */
    details: DiscoverDetails | null;
    /** Whether a newly picked title loads while the previous one stays in the drawer. */
    isSwitchingShow: boolean;
  }>(),
  {
    sortOptions: undefined,
  },
);

const emit = defineEmits<{
  /** The filter drawer's or the empty alert's "clear" button: resets every filter. */
  'clear:filters': [];
  /** "See all" on a row. */
  'click:see-all': [row: DiscoverRow<TFilters>];
  /** The grid's "back" button: shows the rows again. */
  'click:back': [];
  /** A title's card, or a related title in the drawer: opens it in the drawer. */
  'click:show': [show: DiscoverShow];
}>();

const searchInput = defineModel<string>('search', { required: true });
const filters = defineModel<TFilters>('filters', { required: true });
const sort = defineModel<string>('sort', { required: true });
const page = defineModel<number>('page', { required: true });
const isDrawerShown = defineModel<boolean>('drawerShown', { required: true });

const isFilterDrawerVisible = ref<boolean>(false);

const { t } = useI18n();
</script>

<template>
  <!-- A discover tab: its rows, or a grid with pages once the admin searches, filters, sorts or opens a row. -->
  <!-- A search that can't filter now has no filter button. -->
  <search-toolbar
    v-model:search="searchInput"
    v-model:sort="sort"
    :active-filter-count="props.filterDefinitions.length > 0 ? props.activeFilterCount : undefined"
    :placeholder="props.searchPlaceholder"
    :sort-options="props.sortOptions"
    @click:filters="isFilterDrawerVisible = true"
  />

  <template v-if="props.isGridShown">
    <v-row justify="center">
      <v-col cols="auto">
        <v-btn prepend-icon="mdi-arrow-left" variant="text" @click="emit('click:back')">
          {{ t('discover.backToRows') }}
        </v-btn>
      </v-col>
    </v-row>

    <media-grid-skeleton :count="props.pageSize" :grid-style="props.gridStyle" v-if="props.isLoading" />

    <v-row justify="center" v-else-if="props.shows.length > 0">
      <v-col class="d-flex justify-center" cols="12">
        <div :style="props.gridStyle" class="d-flex justify-center flex-0-0">
          <media-grid :item-key="(show: DiscoverShow) => show.key" :items="props.shows">
            <template #default="{ item: show }">
              <discover-card
                :discover-show="show"
                :height="MEDIA_GRID_CARD_SIZE.height"
                :width="MEDIA_GRID_CARD_SIZE.width"
                class="cursor-pointer"
                @click="emit('click:show', show)"
              />
            </template>
          </media-grid>
        </div>
      </v-col>
    </v-row>

    <v-row justify="center" v-else>
      <v-col class="d-flex justify-center" cols="12">
        <v-alert class="flex-0-1" type="info" v-if="props.activeFilterCount > 0">
          {{ t('discover.noMatch') }}
          <template #append>
            <v-btn color="info" size="small" variant="text" @click="emit('clear:filters')">
              {{ t('common.clearFilters') }}
            </v-btn>
          </template>
        </v-alert>
        <v-alert class="flex-0-1" type="info" v-else>{{ t('discover.none') }}</v-alert>
      </v-col>
    </v-row>

    <floating-pagination
      v-model:page="page"
      :has-more="props.mayHaveMorePages"
      :length="props.totalPages"
      class="mb-6"
    />
  </template>

  <discover-rows
    :loading="props.isRowsLoading"
    :rows="props.rows"
    :shows="props.rowShows"
    @click:see-all="(row: DiscoverRow<TFilters>) => emit('click:see-all', row)"
    @click:show="(show: DiscoverShow) => emit('click:show', show)"
    v-else
  />

  <!-- The sources don't count their titles, so the drawer's button shows no count. -->
  <search-filter-drawer
    v-model:filters="filters"
    v-model:is-shown="isFilterDrawerVisible"
    :active-filter-count="props.activeFilterCount"
    :apply-text="t('discover.showResults')"
    :definitions="props.filterDefinitions"
    :is-loading="props.isLoading"
    :total-results="0"
    @clear="emit('clear:filters')"
  />

  <discover-drawer
    v-model:is-shown="isDrawerShown"
    :details="props.details"
    :is-switching-show="props.isSwitchingShow"
    :show="props.drawerShow"
    @click:show="(show: DiscoverShow) => emit('click:show', show)"
  />
</template>
