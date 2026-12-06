<script setup lang="ts" generic="T extends TorrentTableRow">
import type { TorrentTableRow } from './TorrentTableRow';
import type { TorrentCountColumn } from '@/interfaces/torrent/TorrentCountColumn';
import type { DataTableHeader } from 'vuetify';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { SharedMenu, useSharedMenu } from '@/components/common/shared-menu';
import { SharedTooltip } from '@/components/common/shared-tooltip';
import { useCopyText } from '@/composables/common/clipboard/useCopyText';
import { useDataTableSort } from '@/composables/common/table/useDataTableSort';
import { formatFileSize } from '@/utils/common/file/formatFileSize';
import { formatDateTime } from '@/utils/common/time/formatDateTime';

const props = defineProps<{
  torrents: T[];
  /** The count columns after the upload date, such as seeders and leechers. */
  countColumns: TorrentCountColumn<T>[];
  /** The name of the site whose show pages fill a new show in, such as nekoBT. */
  mediaSite: string;
  /** Shows a placeholder instead of the table, for the first load. */
  isPending: boolean;
  /** Shows the table's loading bar while another page or sort loads. */
  loading: boolean;
  /** Whether filters are active, for the empty table's text. */
  isFiltered: boolean;
}>();

defineSlots<{
  /** The site's own details under a torrent's name, such as its badges and uploader. */
  details: (props: { torrent: T }) => unknown;
  /** Buttons at the start of a row's actions, which the parent wires up, such as downloading the torrent. */
  'row-actions': (props: { torrent: T }) => unknown;
}>();

/** Backend sort, such as `-size`; clicking a column header changes it. */
const sort = defineModel<string>('sort', { required: true });

/** The checked torrents. They stay checked across pages, sorts and searches. */
const selected = defineModel<T[]>('selected', { required: true });

const { copyText } = useCopyText();
/** The menu of a row's other actions, one for every row. */
const actionMenu = useSharedMenu<T>();
const { locale, t } = useI18n();
// A sort without a column, such as nekoBT's `best`, shows no header as sorted
const { sortBy } = useDataTableSort(sort, {
  size_bytes: 'size',
  uploaded_at: 'date',
  ...Object.fromEntries(
    props.countColumns.flatMap((column) => (column.sortField ? [[column.key, column.sortField]] : [])),
  ),
});

const headers = computed<DataTableHeader[]>(() => [
  // The only column without a width: it gets the room the others leave.
  { title: t('torrents.name'), key: 'title', sortable: false },
  // Wide enough for the title and the sort arrow side by side, with room between neighbors
  { title: t('torrents.size'), key: 'size_bytes', align: 'end', width: 110 },
  { title: t('torrents.uploaded'), key: 'uploaded_at', align: 'end', width: 200 },
  ...props.countColumns.map((column): DataTableHeader => ({
    title: t(column.titleKey),
    key: column.key,
    align: 'end',
    width: 80,
    sortable: column.sortField !== null,
  })),
  { title: '', key: 'actions', align: 'end', sortable: false, width: 150 },
]);
/** Why a torrent without a show page can't fill a new show in. */
const noMediaPageText = computed<string>(() => t('torrents.noMediaPage', { site: props.mediaSite }));
/** The count columns other than seeders and leechers, which get their own colors. */
const plainCountColumns = computed<TorrentCountColumn<T>[]>(() =>
  props.countColumns.filter((column) => column.key !== 'seeders' && column.key !== 'leechers'),
);

/**
 * Copies a torrent's magnet link, for a torrent client on another machine.
 * @param torrent - The torrent.
 * @returns Nothing.
 */
const copyMagnet = async (torrent: T): Promise<void> => {
  await copyText(torrent.magnet_url, { success: t('torrents.magnetCopied') });
};
</script>

<template>
  <v-skeleton-loader type="table-tbody" v-if="props.isPending" />
  <!--
    Sorted and paged by the backend; the server table only shows the rows it gets. The buttons' hover hints are
    `data-hint` attributes that one shared tooltip shows: a tooltip component per button made every new page slow.
  -->
  <shared-tooltip v-else>
    <v-data-table-server
      v-model="selected"
      v-model:sort-by="sortBy"
      :headers="headers"
      :items="props.torrents"
      :items-length="props.torrents.length"
      :items-per-page="-1"
      :loading="props.loading"
      class="torrent-table"
      initial-sort-order="desc"
      item-value="id"
      hide-default-footer
      hover
      must-sort
      return-object
      show-select
    >
      <template
        v-for="column in props.countColumns"
        :key="column.key"
        #[`header.${column.key}`]="{ column: header, isSorted, getSortIcon }"
      >
        <span :data-hint="t(column.titleKey)" class="d-inline-flex align-center ga-2">
          <v-icon :icon="getSortIcon(header)" size="small" v-if="isSorted(header)" />
          <v-icon :icon="column.icon" size="small" />
        </span>
      </template>

      <template #item.title="{ item }">
        <div class="d-flex flex-column ga-2 py-2">
          <a
            :href="item.view_url"
            class="text-high-emphasis font-weight-bold text-decoration-none text-break"
            rel="noopener"
            target="_blank"
          >
            {{ item.title }}
          </a>

          <slot :torrent="item" name="details" />
        </div>
      </template>

      <template #item.size_bytes="{ value }">
        <span class="text-no-wrap font-weight-medium">{{ formatFileSize(value, locale) }}</span>
      </template>

      <template #item.uploaded_at="{ value }">
        <span class="text-no-wrap text-medium-emphasis">{{ formatDateTime(value, locale) }}</span>
      </template>

      <template #item.seeders="{ value }">
        <span :class="value > 0 ? 'text-success' : 'text-medium-emphasis'" class="font-weight-bold">{{ value }}</span>
      </template>

      <template #item.leechers="{ value }">
        <span :class="value > 0 ? 'text-error' : 'text-medium-emphasis'" class="font-weight-bold">{{ value }}</span>
      </template>

      <template v-for="column in plainCountColumns" :key="column.key" #[`item.${column.key}`]="{ value }">
        <span class="text-medium-emphasis">{{ value }}</span>
      </template>

      <!-- What the app does with the torrent stays in the row. The show page and the raw links for another client are
           in the shared menu. -->
      <template #item.actions="{ item }">
        <div class="d-flex justify-end ga-2">
          <slot :torrent="item" name="row-actions" />
          <!-- It needs the show's page. Without one it stays in place, disabled, so every row's buttons line up;
               the hint sits on a wrapper, since a disabled button gets no hover. -->
          <span :data-hint="item.media_url ? t('torrents.createShow') : noMediaPageText">
            <!-- The new-show editor fills itself in from the show's page -->
            <v-btn
              :disabled="!item.media_url"
              :to="item.media_url ? { name: 'admin-show-new', query: { template: item.media_url } } : undefined"
              icon="mdi-movie-plus-outline"
              size="small"
              variant="text"
            />
          </span>
          <v-btn
            :data-hint="t('common.moreOptions')"
            icon="mdi-dots-vertical"
            size="small"
            variant="text"
            @click="actionMenu.toggle($event, item)"
          />
        </div>
      </template>

      <template #no-data>
        {{ props.isFiltered ? t('torrents.noMatch') : t('torrents.none') }}
      </template>
    </v-data-table-server>
  </shared-tooltip>

  <shared-menu :menu="actionMenu" v-slot="{ item: torrent }">
    <v-list>
      <v-list-item
        :disabled="!torrent.media_url"
        :href="torrent.media_url ?? undefined"
        :subtitle="torrent.media_url ? undefined : noMediaPageText"
        :title="t('torrents.openMediaPage', { site: props.mediaSite })"
        prepend-icon="mdi-open-in-new"
        rel="noopener"
        target="_blank"
      />
      <v-list-item :href="torrent.magnet_url" :title="t('torrents.openMagnet')" prepend-icon="mdi-magnet" />
      <v-list-item
        :title="t('torrents.copyMagnet')"
        prepend-icon="mdi-content-copy"
        @click="void copyMagnet(torrent)"
      />
      <!-- Not every site has `.torrent` files -->
      <v-list-item
        :href="torrent.torrent_url"
        :title="t('torrents.downloadTorrentFile')"
        prepend-icon="mdi-file-download-outline"
        v-if="torrent.torrent_url"
      />
    </v-list>
  </shared-menu>
</template>

<style scoped lang="scss">
.torrent-table {
  :deep(table) {
    table-layout: fixed;
    width: 100%;
  }
}
</style>
