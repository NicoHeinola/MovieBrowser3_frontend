<script setup lang="ts">
import type { NekoBtTorrent } from '@/interfaces/api/models/NekoBtTorrent';
import type { DataTableHeader } from 'vuetify';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { SharedMenu, useSharedMenu } from '@/components/common/shared-menu';
import { SharedTooltip } from '@/components/common/shared-tooltip';
import { useCopyText } from '@/composables/common/clipboard/useCopyText';
import { useDialog } from '@/composables/common/dialog/useDialog';
import { useDataTableSort } from '@/composables/common/table/useDataTableSort';
import { formatFileSize } from '@/utils/common/file/formatFileSize';
import { formatDateTime } from '@/utils/common/time/formatDateTime';
import { getNekoBtBadges } from '../badges/getNekoBtBadges';
import NekoBtBadge from '../badges/NekoBtBadge.vue';
import DownloadIntoShowDialog from '../download-dialog/DownloadIntoShowDialog.vue';
import NekoBtLanguageFlags from './NekoBtLanguageFlags.vue';

const props = defineProps<{
  torrents: NekoBtTorrent[];
  /** Shows a placeholder instead of the table, for the first load. */
  isPending: boolean;
  /** Shows the table's loading bar while another page or sort loads. */
  loading: boolean;
  /** Whether filters are active, for the empty table's text. */
  isFiltered: boolean;
}>();

/** Backend sort, such as `-size`; clicking a column header changes it. */
const sort = defineModel<string>('sort', { required: true });

/** The count columns. Each header is an icon with a hint, so the name gets the room their titles took. */
const COUNT_COLUMNS = [
  { key: 'seeders', icon: 'mdi-arrow-up-bold', titleKey: 'torrents.seeders' },
  { key: 'leechers', icon: 'mdi-arrow-down-bold', titleKey: 'torrents.leechers' },
  { key: 'downloads', icon: 'mdi-check-all', titleKey: 'torrents.downloads' },
] as const;

const dialog = useDialog();
const { copyText } = useCopyText();
/** The menu of a row's other actions, one for every row. */
const actionMenu = useSharedMenu<NekoBtTorrent>();
const { locale, t } = useI18n();
// `best` has no column, so no header shows as sorted while it's picked
const { sortBy } = useDataTableSort(sort, {
  size_bytes: 'size',
  uploaded_at: 'date',
  seeders: 'seeders',
  leechers: 'leechers',
  downloads: 'downloads',
});

const headers = computed<DataTableHeader[]>(() => [
  // The only column without a width: it gets the room the others leave.
  { title: t('torrents.name'), key: 'title', sortable: false },
  // Wide enough for the title and the sort arrow side by side, with room between neighbors
  { title: t('torrents.size'), key: 'size_bytes', align: 'end', width: 110 },
  { title: t('torrents.uploaded'), key: 'uploaded_at', align: 'end', width: 200 },
  ...COUNT_COLUMNS.map((column): DataTableHeader => ({
    title: t(column.titleKey),
    key: column.key,
    align: 'end',
    width: 80,
  })),
  { title: '', key: 'actions', align: 'end', sortable: false, width: 150 },
]);

/**
 * Opens the dialog that sends the torrent into a show; it opens that show's editor itself.
 * @param torrent - The torrent.
 * @returns Nothing.
 */
const openDownloadDialog = async (torrent: NekoBtTorrent): Promise<void> => {
  await dialog.showDialog<void, { torrent: NekoBtTorrent }>({ component: DownloadIntoShowDialog, props: { torrent } });
};

/**
 * Copies a torrent's magnet link, for a torrent client on another machine.
 * @param torrent - The torrent.
 * @returns Nothing.
 */
const copyMagnet = async (torrent: NekoBtTorrent): Promise<void> => {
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
      v-model:sort-by="sortBy"
      :headers="headers"
      :items="props.torrents"
      :items-length="props.torrents.length"
      :items-per-page="-1"
      :loading="props.loading"
      class="torrent-table"
      initial-sort-order="desc"
      hide-default-footer
      hover
      must-sort
    >
      <template
        v-for="column in COUNT_COLUMNS"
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

          <div class="d-flex flex-wrap ga-2">
            <neko-bt-badge v-for="badge in getNekoBtBadges(item)" :badge="badge" :key="badge.key" />
          </div>

          <div class="d-flex flex-wrap align-center ga-4 text-medium-emphasis text-body-small">
            <span v-if="item.groups.length > 0">
              <i class="mdi mdi-account-group" /> {{ item.groups.join(', ') }}
            </span>
            <span v-if="item.uploader && !item.groups.includes(item.uploader)">
              <i class="mdi mdi-account" /> {{ item.uploader }}
            </span>
            <neko-bt-language-flags
              :codes="item.audio_languages"
              icon="mdi-volume-high"
              v-if="item.audio_languages.length > 0"
            />
            <neko-bt-language-flags
              :codes="item.subtitle_languages"
              icon="mdi-subtitles-outline"
              v-if="item.subtitle_languages.length > 0"
            />
          </div>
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

      <template #item.downloads="{ value }">
        <span class="text-medium-emphasis">{{ value }}</span>
      </template>

      <!-- What the app does with the torrent stays in the row. The nekoBT page and the raw links for another client are
           in the shared menu. -->
      <template #item.actions="{ item }">
        <div class="d-flex justify-end ga-2">
          <v-btn
            :data-hint="t('download.addToShow')"
            icon="mdi-download-box-outline"
            size="small"
            variant="text"
            @click="void openDownloadDialog(item)"
          />
          <!-- It needs the show's nekoBT page. Without one it stays in place, disabled, so every row's buttons line up;
               the hint sits on a wrapper, since a disabled button gets no hover. -->
          <span :data-hint="item.media_url ? t('torrents.createShow') : t('torrents.noNekoBtPage')">
            <!-- The new-show editor fills itself in from the show's nekoBT page -->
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
        :subtitle="torrent.media_url ? undefined : t('torrents.noNekoBtPage')"
        :title="t('torrents.openNekoBtPage')"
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
      <v-list-item
        :href="torrent.torrent_url"
        :title="t('torrents.downloadTorrentFile')"
        prepend-icon="mdi-file-download-outline"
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
