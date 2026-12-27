<script setup lang="ts">
import type { DiscoverShow } from '@/interfaces/discover/DiscoverShow';

import { useQueryClient } from '@tanstack/vue-query';
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { useDialog } from '@/composables/common/dialog/useDialog';
import { useCommonSnackbar } from '@/composables/common/snackbar/useCommonSnackbar';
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
 * @param showId - The library's show that the downloads go into.
 * @param show - The title. A caller that waits first passes its own copy, as the drawer can switch titles.
 * @returns Nothing.
 */
const openTorrents = async (showId: number, show: DiscoverShow): Promise<void> => {
  const query = {
    [TORRENTS_TARGET_SHOW_PARAM]: String(showId),
    q: show.name,
    [TORRENTS_SITE_PARAM]: show.torrentSite,
  };

  await router.push({ name: 'admin-torrents', query });
};

/**
 * Opens the editor of a show of the library.
 * @param showId - The show.
 * @returns Nothing.
 */
const editShow = async (showId: number): Promise<void> => {
  await router.push({ name: 'admin-show-edit', params: { showId } });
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

  await openTorrents(showId, show);
};

/**
 * Opens the new show editor, filled in from the title's page.
 * @returns Nothing.
 */
const addToLibrary = async (): Promise<void> => {
  await router.push({ name: 'admin-show-new', query: { template: props.show.templateUrl } });
};
</script>

<template>
  <!--
    What to do with the title. A new show starts in the show editor, which finds its torrents. Torrents for a show of
    the library go straight into it.
  -->
  <div class="d-flex flex-wrap ga-2">
    <template v-if="props.show.showId === null">
      <v-btn color="primary" prepend-icon="mdi-plus" @click="void addToLibrary()">
        {{ t('discover.actions.addToLibrary') }}
      </v-btn>
      <v-btn
        :loading="isSaving"
        prepend-icon="mdi-folder-plus-outline"
        variant="tonal"
        @click="void addToExistingShow()"
      >
        {{ t('discover.actions.addToExistingShow') }}
      </v-btn>
    </template>
    <template v-else>
      <v-btn color="primary" prepend-icon="mdi-magnify" @click="void openTorrents(props.show.showId, props.show)">
        {{ t('torrents.findTorrents') }}
      </v-btn>
      <v-btn prepend-icon="mdi-pencil" variant="tonal" @click="void editShow(props.show.showId)">
        {{ t('discover.actions.editShow') }}
      </v-btn>
    </template>
  </div>
</template>
