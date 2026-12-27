<script setup lang="ts" generic="T extends TorrentTableRow, TFilters extends Record<keyof TFilters, SearchFilterValue>">
import type { TorrentTableRow } from './TorrentTableRow';
import type { SearchFilterDefinition } from '@/interfaces/common/search/SearchFilterDefinition';
import type { SearchFilterValue } from '@/interfaces/common/search/SearchFilterValue';
import type { TorrentCountColumn } from '@/interfaces/torrent/TorrentCountColumn';
import type { TorrentTarget } from '@/interfaces/torrent/TorrentTarget';
import type { Ref } from 'vue';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { SearchFilterDrawer } from '@/components/common/filter-drawer';
import { SearchToolbar } from '@/components/common/search-toolbar';
import { useTorrentDownload } from './download/useTorrentDownload';
import TorrentTable from './TorrentTable.vue';

const props = defineProps<{
  /** The site's name, as the site writes it. */
  siteName: string;
  /** The site's home page, for the link next to the search. */
  siteUrl: string;
  /** The name of the site whose show pages the torrents link to, such as nekoBT. */
  mediaSite: string;
  searchPlaceholder: string;
  /** Where torrents go straight away, without the show picker; null to pick a show each time. */
  target: TorrentTarget | null;
  torrents: T[];
  countColumns: TorrentCountColumn<T>[];
  filterDefinitions: SearchFilterDefinition<keyof TFilters & string>[];
  activeFilterCount: number;
  /** How many results the search has, for the filter drawer's button; null for a site that doesn't count them. */
  resultCount: number | null;
  /** Shows the table's loading bar while the first load or another search, sort or page loads. */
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
/** The checked torrents, which the buttons above the table add. */
const selected = ref<T[]>([]) as Ref<T[]>;

const { isCreating, downloadHint, pickShow, download } = useTorrentDownload(() => props.target);
const { t } = useI18n();

/** The main button above the table, which adds every checked torrent. */
const addSelectedText = computed<string>(() => {
  const count = selected.value.length;

  return props.target
    ? t('torrents.addSelectedToShow', { count, show: props.target.name }, count)
    : t('torrents.addSelected', { count }, count);
});

/**
 * The hint of a row's download button. The button adds only its own torrent, so it is off while torrents are checked,
 * and the hint says how to turn it on again.
 */
const rowHint = computed<string>(() => {
  const count = selected.value.length;

  return count > 0 ? t('torrents.clearSelectionHint', { count }, count) : downloadHint.value;
});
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
      <!-- Always there, so the table doesn't jump when the first torrent is checked -->
      <div class="d-flex align-center justify-end ga-2 mb-4">
        <v-btn prepend-icon="mdi-close" variant="text" @click="selected = []" v-if="selected.length > 0">
          {{ t('torrents.clearSelection') }}
        </v-btn>
        <v-btn
          :disabled="selected.length === 0 || isCreating"
          prepend-icon="mdi-movie-search-outline"
          variant="tonal"
          @click="void pickShow(selected)"
          v-if="props.target"
        >
          {{ t('torrents.addToOtherShow') }}
        </v-btn>
        <v-btn
          :disabled="selected.length === 0"
          :loading="isCreating"
          color="primary"
          prepend-icon="mdi-download-box-outline"
          variant="tonal"
          @click="void download(selected)"
        >
          <!-- A show's name can be long -->
          <span class="d-inline-block text-truncate" style="max-width: 480px">{{ addSelectedText }}</span>
        </v-btn>
      </div>

      <torrent-table
        v-model:selected="selected"
        v-model:sort="sort"
        :count-columns="props.countColumns"
        :is-filtered="props.activeFilterCount > 0"
        :loading="props.isLoading"
        :media-site="props.mediaSite"
        :torrents="props.torrents"
      >
        <template #details="{ torrent }">
          <slot :torrent="torrent" name="details" />
        </template>

        <template #row-actions="{ torrent }">
          <!-- The hint sits on a wrapper, since a disabled button gets no hover -->
          <span :data-hint="rowHint">
            <v-btn
              :disabled="isCreating || selected.length > 0"
              icon="mdi-download-box-outline"
              size="small"
              variant="text"
              @click="void download([torrent])"
            />
          </span>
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
