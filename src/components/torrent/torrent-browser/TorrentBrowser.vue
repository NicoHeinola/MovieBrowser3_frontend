<script setup lang="ts" generic="T extends TorrentTableRow, TFilters extends Record<keyof TFilters, SearchFilterValue>">
import type { TorrentTableRow } from './TorrentTableRow';
import type { Show } from '@/interfaces/api/models/Show';
import type { SearchFilterDefinition } from '@/interfaces/common/search/SearchFilterDefinition';
import type { SearchFilterValue } from '@/interfaces/common/search/SearchFilterValue';
import type { TorrentCountColumn } from '@/interfaces/torrent/TorrentCountColumn';
import type { Ref } from 'vue';
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { SearchFilterDrawer } from '@/components/common/filter-drawer';
import { SearchToolbar } from '@/components/common/search-toolbar';
import { useTorrentDownload } from './download/useTorrentDownload';
import TorrentSelectionActions from './TorrentSelectionActions.vue';
import TorrentTable from './TorrentTable.vue';

const props = defineProps<{
  /** The site's name, as the site writes it. */
  siteName: string;
  /** The site's home page, for the link next to the search. */
  siteUrl: string;
  /** The name of the site whose show pages fill a new show in, such as nekoBT. */
  mediaSite: string;
  searchPlaceholder: string;
  /** The show torrents go into straight away, without the show picker; null to pick one each time. */
  targetShow: Show | null;
  torrents: T[];
  countColumns: TorrentCountColumn<T>[];
  filterDefinitions: SearchFilterDefinition<keyof TFilters & string>[];
  activeFilterCount: number;
  /** How many results the search has, for the filter drawer's button; null for a site that doesn't count them. */
  resultCount: number | null;
  /** Shows a placeholder instead of the table, for the first load. */
  isPending: boolean;
  /** Shows the table's loading bar while another search, sort or page loads. */
  isLoading: boolean;
}>();

const emit = defineEmits<{
  /** The filter drawer's "clear" button: resets every filter. */
  'clear:filters': [];
}>();

defineSlots<{
  /** The site's own details under a torrent's name, such as its badges and uploader. */
  details: (props: { torrent: T }) => unknown;
  /** A note about the results, under the table. */
  footer?: () => unknown;
}>();

const searchInput = defineModel<string>('search', { required: true });
const filters = defineModel<TFilters>('filters', { required: true });
/** Backend sort, such as `-size`; the table's column headers change it. */
const sort = defineModel<string>('sort', { required: true });

const isFilterDrawerVisible = ref<boolean>(false);
/** The checked torrents, which the Actions menu acts on. */
const selected = ref<T[]>([]) as Ref<T[]>;

const { isCreating, downloadHint, pickShow, addToTargetShow, download } = useTorrentDownload(() => props.targetShow);
const { t } = useI18n();
</script>

<template>
  <!-- No sort menu: the table's column headers sort. -->
  <search-toolbar
    v-model:search="searchInput"
    :active-filter-count="props.activeFilterCount"
    :placeholder="props.searchPlaceholder"
    @click:filters="isFilterDrawerVisible = true"
  >
    <template #append>
      <v-btn
        :href="props.siteUrl"
        icon="mdi-open-in-new"
        rel="noopener"
        size="small"
        target="_blank"
        variant="tonal"
        v-tooltip:bottom="t('torrents.openSite', { site: props.siteName })"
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

      <torrent-table
        v-model:selected="selected"
        v-model:sort="sort"
        :count-columns="props.countColumns"
        :is-filtered="props.activeFilterCount > 0"
        :is-pending="props.isPending"
        :loading="props.isLoading"
        :media-site="props.mediaSite"
        :torrents="props.torrents"
      >
        <template #details="{ torrent }">
          <slot :torrent="torrent" name="details" />
        </template>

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
      </torrent-table>

      <slot name="footer" />
    </v-col>
  </v-row>

  <!-- A site that doesn't count its results gets a button without a number. -->
  <search-filter-drawer
    v-model:filters="filters"
    v-model:is-shown="isFilterDrawerVisible"
    :active-filter-count="props.activeFilterCount"
    :apply-text="props.resultCount === null ? t('torrents.showResults') : undefined"
    :definitions="props.filterDefinitions"
    :is-loading="props.isLoading"
    :total-results="props.resultCount ?? 0"
    @clear="emit('clear:filters')"
  />
</template>
