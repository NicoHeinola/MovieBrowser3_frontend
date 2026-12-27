<script setup lang="ts">
import type { ShowEntryFormData } from '../entries/ShowEntryFormData';
import type { DownloadFilePickerSource } from './downloadFilePickerDialogProps';

import { useI18n } from 'vue-i18n';
import { useDownloadEpisodes } from './useDownloadEpisodes';

const props = defineProps<{
  /** The torrent, with the files still free to pick. */
  source: DownloadFilePickerSource;
  /** The show's seasons and movies, which the files can go into. */
  entries: ShowEntryFormData[];
}>();

const { addDownloadEpisodes } = useDownloadEpisodes();
const { t } = useI18n();

/**
 * Picks the files for the show's only entry. With several, the button's menu asks which one takes them.
 * @returns Nothing.
 */
const pickFilesForOnlyEntry = async (): Promise<void> => {
  const [entry] = props.entries;

  if (entry && props.entries.length === 1) {
    await addDownloadEpisodes(entry, [props.source]);
  }
};
</script>

<template>
  <v-btn
    :append-icon="props.entries.length > 1 ? 'mdi-chevron-down' : undefined"
    :disabled="props.source.availableFiles.length === 0 || props.entries.length === 0"
    color="primary"
    prepend-icon="mdi-playlist-plus"
    size="small"
    variant="tonal"
    @click="void pickFilesForOnlyEntry()"
  >
    {{ t('download.pickFiles') }}

    <v-menu activator="parent" location="bottom end" v-if="props.entries.length > 1">
      <v-list density="compact">
        <v-list-subheader>{{ t('download.pickFilesFor') }}</v-list-subheader>
        <v-list-item
          v-for="(entry, entryIndex) in props.entries"
          :title="entry.name"
          @click="void addDownloadEpisodes(entry, [props.source])"
          :key="entryIndex"
        />
      </v-list>
    </v-menu>
  </v-btn>
</template>
