<script setup lang="ts">
import type { DiscoverShow } from '@/interfaces/discover/DiscoverShow';

import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { TORRENTS_NEW_SHOW_PARAM } from '@/data/torrent/torrentsNewShowParam';
import { TORRENTS_TARGET_SHOW_PARAM } from '@/data/torrent/torrentsTargetShowParam';

const props = defineProps<{
  show: DiscoverShow;
}>();

const router = useRouter();
const { t } = useI18n();

/**
 * Opens the Torrents page searching for the title. Its downloads go into the library's show of it, or else into a new
 * show filled in from the title's page.
 * @returns Nothing.
 */
const findTorrents = async (): Promise<void> => {
  const target =
    props.show.showId === null
      ? { [TORRENTS_NEW_SHOW_PARAM]: props.show.templateUrl }
      : { [TORRENTS_TARGET_SHOW_PARAM]: String(props.show.showId) };

  await router.push({ name: 'admin-torrents', query: { ...target, q: props.show.name } });
};

/**
 * Opens the new show editor, filled in from the title's page.
 * @returns Nothing.
 */
const addWithoutTorrents = async (): Promise<void> => {
  await router.push({ name: 'admin-show-new', query: { template: props.show.templateUrl } });
};

/**
 * Opens the editor of the library's show of the title.
 * @returns Nothing.
 */
const editShow = async (): Promise<void> => {
  await router.push({ name: 'admin-show-edit', params: { showId: props.show.showId } });
};
</script>

<template>
  <!-- What to do with the title: find torrents for it, and add it to the library or edit its show there. -->
  <div class="d-flex flex-wrap ga-2">
    <v-btn color="primary" prepend-icon="mdi-magnify" @click="void findTorrents()">
      {{ t('discover.actions.findTorrents') }}
    </v-btn>
    <v-btn prepend-icon="mdi-pencil" variant="tonal" @click="void editShow()" v-if="props.show.showId !== null">
      {{ t('discover.actions.editShow') }}
    </v-btn>
    <v-btn prepend-icon="mdi-plus" variant="tonal" @click="void addWithoutTorrents()" v-else>
      {{ t('discover.actions.addWithoutTorrents') }}
    </v-btn>
  </div>
</template>
