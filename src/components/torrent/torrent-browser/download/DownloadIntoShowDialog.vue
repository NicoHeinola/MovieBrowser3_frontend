<script setup lang="ts">
import type { DownloadIntoShowDialogProps } from './downloadIntoShowDialogProps';

import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';

import { BaseDialog } from '@/components/common/base-dialog';
import { CoverListItem } from '@/components/common/cover-list-item';
import { DownloadCard } from '@/components/download/download-card';
import { ShowPicker } from '@/components/show/show-picker';
import { useDownloadCreate } from '@/composables/download/useDownloadCreate';
import { ShowQueryKey } from '@/enums/show/showQueryKey';
import { formatFileSize } from '@/utils/common/file/formatFileSize';
import { getTorrentDownloadRequest } from './getTorrentDownloadRequest';

const props = defineProps<DownloadIntoShowDialogProps>();

const isDialogVisible = defineModel<boolean>({ required: true });

/** The picked target: a show's id, or `'new'` for a new show. Empty until one is picked. */
const selected = ref<(number | 'new')[]>([]);

const router = useRouter();
const { createDownloads, isCreating } = useDownloadCreate();
const { locale, t } = useI18n();

/** The site's page of the show, from the first torrent that has one, which fills a new show in. */
const mediaUrl = computed<string | null>(
  () => props.torrents.find((torrent) => torrent.media_url !== null)?.media_url ?? null,
);

/**
 * Hands the torrents to qBittorrent and opens the picked show's editor with them, where their files are picked. When
 * every one fails, the dialog stays open, to retry once qBittorrent is fixed.
 * @returns Nothing.
 */
const startDownload = async (): Promise<void> => {
  const [target] = selected.value;

  if (target === undefined || isCreating.value) {
    return;
  }

  const downloadIds = await createDownloads(props.torrents.map((torrent) => getTorrentDownloadRequest(torrent)));

  if (downloadIds.length === 0) {
    return;
  }

  const download = downloadIds.map(String);

  // A new show fills itself in from the site's page of the show, when there is one
  await (target === 'new'
    ? router.push({ name: 'admin-show-new', query: { template: mediaUrl.value ?? undefined, download } })
    : router.push({ name: 'admin-show-edit', params: { showId: target }, query: { download } }));

  props.close();
};
</script>

<template>
  <base-dialog v-model="isDialogVisible" max-width="600px">
    <template #title>
      {{ t('download.addTorrentsToShow', { count: props.torrents.length }, props.torrents.length) }}
    </template>

    <template #default>
      <div class="d-flex flex-column ga-4">
        <!-- Each torrent, scrolling once there are more than a few -->
        <div class="d-flex flex-column ga-2 overflow-y-auto" style="max-height: 220px">
          <download-card
            v-for="torrent in props.torrents"
            :details="formatFileSize(torrent.size_bytes, locale)"
            :name="torrent.title"
            :key="torrent.magnet_url"
          />
        </div>

        <span class="text-medium-emphasis text-body-small">{{ t('download.pickShowHint') }}</span>

        <show-picker v-model="selected" :disabled="isCreating" :query-key="ShowQueryKey.DownloadTargetShows">
          <!-- Always first, also while shows load -->
          <template #prepend>
            <cover-list-item
              :subtitle="mediaUrl ? t('download.newShowFilled') : t('download.newShowEmpty')"
              :title="t('download.newShow')"
              :value="'new'"
              class="mb-4"
              color="primary"
              icon="mdi-movie-plus-outline"
              rounded="lg"
            />
            <v-divider class="mb-4" />
          </template>
        </show-picker>
      </div>
    </template>

    <template #actions>
      <v-spacer />
      <v-btn :disabled="isCreating" variant="text" @click="props.close()"> {{ t('common.cancel') }} </v-btn>
      <v-btn
        :disabled="selected.length === 0"
        :loading="isCreating"
        color="primary"
        variant="flat"
        @click="void startDownload()"
      >
        {{ t('download.continue') }}
      </v-btn>
    </template>
  </base-dialog>
</template>
