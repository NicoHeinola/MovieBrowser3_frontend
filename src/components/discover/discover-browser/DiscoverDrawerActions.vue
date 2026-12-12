<script setup lang="ts">
import type { DiscoverShow } from '@/interfaces/discover/DiscoverShow';
import type { LocationQueryRaw } from 'vue-router';

import { useQueryClient } from '@tanstack/vue-query';
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { useDialog } from '@/composables/common/dialog/useDialog';
import { useCommonSnackbar } from '@/composables/common/snackbar/useCommonSnackbar';
import { TORRENTS_NEW_SHOW_PARAM } from '@/data/torrent/torrentsNewShowParam';
import { TORRENTS_SITE_PARAM } from '@/data/torrent/torrentsSiteParam';
import { TORRENTS_TARGET_SHOW_PARAM } from '@/data/torrent/torrentsTargetShowParam';
import { AniListDiscoverQueryKey } from '@/enums/discover/aniListDiscoverQueryKey';
import { CinemetaDiscoverQueryKey } from '@/enums/discover/cinemetaDiscoverQueryKey';
import { ShowQueryKey } from '@/enums/show/showQueryKey';
import { showTitleService } from '@/services/show/showTitleService';
import { getQueryKeyFilter } from '@/utils/common/query/getQueryKeyFilter';
import ExistingShowDialog from './ExistingShowDialog.vue';

const props = defineProps<{
  show: DiscoverShow;
}>();

const dialog = useDialog();
const router = useRouter();
const queryClient = useQueryClient();
const { showAPIErrorSnackbar } = useCommonSnackbar();
const { t } = useI18n();

const isSaving = ref<boolean>(false);

/**
 * Opens the Torrents page, searching the title's site for its name.
 * @param target - The query params that say where the downloads go.
 * @param show - The title. A caller that waits first passes its own copy, as the drawer can switch titles.
 * @returns Nothing.
 */
const openTorrents = async (target: LocationQueryRaw, show: DiscoverShow): Promise<void> => {
  const query = { ...target, q: show.name, [TORRENTS_SITE_PARAM]: show.torrentSite };
  await router.push({ name: 'admin-torrents', query });
};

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

  await openTorrents(target, props.show);
};

/**
 * Asks which show the title goes into, and saves the title on it, so the discover page knows it from then on. Then
 * opens the Torrents page with that show as the target. A failed save shows in a snackbar, and the page stays.
 * @returns Nothing.
 */
const addToExistingShow = async (): Promise<void> => {
  // The drawer can switch titles while the dialog is open
  const { show } = props;
  const { name } = show;
  const showId = await dialog.showDialog<number, { name: string }>({
    component: ExistingShowDialog,
    props: { name },
  });

  if (!showId) {
    return;
  }

  isSaving.value = true;

  try {
    await showTitleService.create(showId, { title: name, is_primary: false });

    // Not awaited: the page changes right away
    void queryClient.invalidateQueries(
      getQueryKeyFilter(ShowQueryKey, AniListDiscoverQueryKey, CinemetaDiscoverQueryKey),
    );
  } catch (error: unknown) {
    showAPIErrorSnackbar(error);
    return;
  } finally {
    isSaving.value = false;
  }

  await openTorrents({ [TORRENTS_TARGET_SHOW_PARAM]: String(showId) }, show);
};

/**
 * Opens the new show editor, filled in from the title's page.
 * @returns Nothing.
 */
const addToNewShow = async (): Promise<void> => {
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
    <template v-else>
      <v-btn
        :loading="isSaving"
        prepend-icon="mdi-folder-plus-outline"
        variant="tonal"
        @click="void addToExistingShow()"
      >
        {{ t('discover.actions.addToExistingShow') }}
      </v-btn>
      <v-btn prepend-icon="mdi-plus" variant="tonal" @click="void addToNewShow()">
        {{ t('discover.actions.addToNewShow') }}
      </v-btn>
    </template>
  </div>
</template>
