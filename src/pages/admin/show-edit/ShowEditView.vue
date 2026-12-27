<script setup lang="ts">
import type { Download } from '@/interfaces/api/models/Download';
import type { ShowTemplate } from '@/interfaces/api/models/ShowTemplate';
import { useEventListener } from '@vueuse/core';
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router';

import { PageBackground } from '@/components/common/page-background';
import { PageContainer } from '@/components/common/page-container';
import { AddTorrentDialog } from '@/components/download/add-torrent-dialog';
import { ShowEditor, ShowEditorHero, ShowEditorSaveBar, ShowEditorSkeleton } from '@/components/show/show-editor';
import { ShowTemplateDialog, useShowTemplate } from '@/components/show/show-template-dialog';
import { useConfirmDialog } from '@/composables/common/dialog/useConfirmDialog';
import { useDialog } from '@/composables/common/dialog/useDialog';
import { useCommonSnackbar } from '@/composables/common/snackbar/useCommonSnackbar';
import { useDownloadCancel } from '@/composables/download/useDownloadCancel';
import { getQueryString } from '@/utils/common/route/getQueryString';
import { getUnpickedDownloads } from './getUnpickedDownloads';
import { removeDownloadPicks } from './removeDownloadPicks';
import { useDownloadLink } from './useDownloadLink';
import { useShowEditor } from './useShowEditor';
import { useShowEditorDownloads } from './useShowEditorDownloads';
import { useShowVideoFileCheck } from './useShowVideoFileCheck';
import { useTorrentsTab } from './useTorrentsTab';
import { useUnusedDownloadCancel } from './useUnusedDownloadCancel';

const editor = useTemplateRef<InstanceType<typeof ShowEditor>>('editor');

/** The page link the new show was last filled in from, or the one it was opened with, for the link dialog. */
const templateUrl = ref<string>('');
/** Whether the user has left the page, so a template that finishes loading afterwards isn't filled in. */
let hasLeftPage = false;

const route = useRoute();
const router = useRouter();
const { confirm } = useConfirmDialog();
const dialog = useDialog();
const { showSuccessSnackbar, showWarningSnackbar } = useCommonSnackbar();
const { t } = useI18n();

/** The edited show's id from the URL, or null on the page for adding a show. */
const showId = computed<number | null>(() => {
  if (route.name !== 'admin-show-edit') {
    return null;
  }

  return Number(route.params.showId);
});

const {
  show,
  isLoading,
  isLoadError,
  isSaving,
  isDeleting,
  hasChanges,
  hasUserChanges,
  episodeProgress,
  save,
  remove,
  discard,
  reload,
  applyTemplate,
} = useShowEditor(showId);
const { isLoading: isLoadingTemplate, loadTemplate } = useShowTemplate();
const { linkedIds, addToLink, removeFromLink } = useDownloadLink();

const { downloads, refreshAfterSave } = useShowEditorDownloads(linkedIds, () => show.value?.entries ?? []);
const { openTorrentsTab } = useTorrentsTab(showId, addToLink);
const { cancelDownload } = useDownloadCancel();
const { hasUnusedDownloads, offerUnusedDownloadCancel } = useUnusedDownloadCancel(downloads);

const isNew = computed<boolean>(() => showId.value === null);

/** Whether a discard has anything to undo: unsaved changes, or added torrents it can cancel. */
const canDiscard = computed<boolean>(() => hasChanges.value || hasUnusedDownloads.value);

const { isChecking: isCheckingVideoFiles, checkShow } = useShowVideoFileCheck();

/**
 * Returns to the page the editor was opened from, such as the show list with its filters, or to the show list when
 * the editor was opened directly.
 * @returns Nothing.
 */
const goBack = async (): Promise<void> => {
  // Vue Router keeps the previous in-app URL in the history state; without one, going back would leave the app.
  if (window.history.state?.back) {
    router.back();
    return;
  }

  await router.push({ name: 'admin-shows' });
};

/**
 * Asks before a new show is created with torrents that would download nothing, because none of their files are picked.
 * @returns Whether to create the show.
 */
const confirmUnpickedDownloads = async (): Promise<boolean> => {
  const count = getUnpickedDownloads(downloads.value, show.value?.entries ?? []).length;

  if (count === 0) {
    return true;
  }

  return await confirm({
    message: t('showEditor.unpickedConfirm', { count }, count),
    confirmText: t('showEditor.createAnyway'),
    confirmColor: 'warning',
    cancelText: t('showEditor.pickFilesFirst'),
  });
};

/**
 * Validates and saves the show. A new show moves to its own edit URL, so a reload opens it again.
 * @returns Nothing.
 */
const saveShow = async (): Promise<void> => {
  if (isSaving.value || !hasChanges.value) {
    return;
  }

  const isValid = await editor.value?.validate();

  if (!isValid) {
    showWarningSnackbar(t('showEditor.fixErrors'));
    return;
  }

  const wasNew = isNew.value;

  if (wasNew && !(await confirmUnpickedDownloads())) {
    return;
  }

  const savedId = await save();

  if (savedId === null) {
    return;
  }

  refreshAfterSave();

  // The downloads stay in the URL, so more of their files can still be picked
  if (wasNew) {
    const query = { download: linkedIds.value.map(String) };

    await router.replace({ name: 'admin-show-edit', params: { showId: savedId }, query });
  }
};

/**
 * Throws away unsaved changes after the user confirms, then offers to cancel the torrents no show uses yet, such as
 * ones added in the editor. A discard with only such torrents goes straight to that offer.
 * @returns Nothing.
 */
const discardChanges = async (): Promise<void> => {
  if (hasChanges.value) {
    const isConfirmed = await confirm({
      message: t('showEditor.discardConfirm'),
      confirmText: t('showEditor.discard'),
      confirmColor: 'error',
      cancelText: t('common.cancel'),
    });

    if (!isConfirmed) {
      return;
    }

    discard();
  }

  const { cancelledIds } = await offerUnusedDownloadCancel();

  await forgetCancelledDownloads(cancelledIds);
};

/**
 * Adds a torrent pasted as a magnet link, such as one from nyaa.
 * @returns Nothing.
 */
const addTorrent = async (): Promise<void> => {
  const addedId = await dialog.showDialog<number>({ component: AddTorrentDialog });

  if (addedId !== undefined) {
    await addToLink([addedId]);
  }
};

/**
 * Takes cancelled torrents out of the link and brings the draft up to date. A created show loads again, as the cancel
 * can have removed episodes. A new show keeps its draft, without the torrents' picks, so a save doesn't send them.
 * @param cancelledIds - The cancelled torrents' download ids.
 * @returns Nothing.
 */
const forgetCancelledDownloads = async (cancelledIds: number[]): Promise<void> => {
  if (cancelledIds.length === 0) {
    return;
  }

  await removeFromLink(cancelledIds);

  if (!isNew.value) {
    await reload();
    return;
  }

  for (const downloadId of cancelledIds) {
    removeDownloadPicks(show.value?.entries ?? [], downloadId);
  }
};

/**
 * Cancels one of the show's torrents through the cancel dialog, such as one added by mistake. A created show loads
 * again afterwards, so its unsaved changes must be saved first.
 * @param download - The torrent.
 * @returns Nothing.
 */
const cancelShowDownload = async (download: Download): Promise<void> => {
  if (!isNew.value && hasChanges.value) {
    showWarningSnackbar(t('download.saveBeforeCancel'));
    return;
  }

  if (await cancelDownload(download)) {
    await forgetCancelledDownloads([download.id]);
  }
};

/**
 * Fills the new show in from a template, after the user agrees to replace what they've changed so far.
 * @param template - The template.
 * @returns Nothing.
 */
const fillFromTemplate = async (template: ShowTemplate): Promise<void> => {
  const isReplacing =
    !hasUserChanges.value ||
    (await confirm({
      message: t('showEditor.template.replaceConfirm'),
      confirmText: t('showEditor.template.replace'),
      confirmColor: 'warning',
      cancelText: t('common.cancel'),
    }));

  if (!isReplacing) {
    return;
  }

  await applyTemplate(template);
  templateUrl.value = template.source_url;

  showSuccessSnackbar(t('showEditor.template.filled'));
};

/**
 * Asks for a page link and fills the new show in from it.
 * @returns Nothing.
 */
const openTemplateDialog = async (): Promise<void> => {
  const template = await dialog.showDialog<ShowTemplate, Record<string, unknown>>({
    component: ShowTemplateDialog,
    props: { initialUrl: templateUrl.value },
  });

  if (template) {
    await fillFromTemplate(template);
  }
};

/**
 * Deletes the show and leaves the editor.
 * @returns Nothing.
 */
const deleteShow = async (): Promise<void> => {
  if (await remove()) {
    await goBack();
  }
};

onBeforeRouteLeave(async (to) => {
  // A new show's switch to its edit URL after a save passes: the show is saved, and its torrents are its own now
  if (to.name === 'admin-show-edit' && Number(to.params.showId) === show.value?.id) {
    return true;
  }

  // A running save still counts as unsaved: if it fails after the user left, the edits would be gone
  const isLeaving =
    !hasUserChanges.value ||
    (await confirm({
      message: t('showEditor.leaveConfirm'),
      confirmText: t('showEditor.leave'),
      confirmColor: 'error',
      cancelText: t('showEditor.stay'),
    }));

  // A running save may be about to give the torrents to the show
  if (!isLeaving || isSaving.value || !isNew.value) {
    return isLeaving;
  }

  const { cancelledIds, hasFailedCancel } = await offerUnusedDownloadCancel();

  // The page stays after a failed cancel, so the cancelled ones leave the link and the draft. On a leave the link stays
  // as it is: a link change
  // starts a new navigation, which would cancel the leave.
  if (hasFailedCancel) {
    await forgetCancelledDownloads(cancelledIds);
  }

  return !hasFailedCancel;
});

// Reloading or closing the tab would lose unsaved changes too, so the browser asks first.
useEventListener(window, 'beforeunload', (event: BeforeUnloadEvent) => {
  if (hasUserChanges.value) {
    event.preventDefault();
  }
});

// A new show opened from a link elsewhere (such as Discover's "Add to library") starts from that link's template
onMounted(async () => {
  const linkedUrl = getQueryString(route.query.template);

  if (isNew.value && linkedUrl) {
    templateUrl.value = linkedUrl;
    const template = await loadTemplate(linkedUrl);

    // The user may have left while the site answered; filling in then would only pop a snackbar on another page
    if (template && !hasLeftPage) {
      await fillFromTemplate(template);
    }
  }
});

onBeforeUnmount(() => {
  hasLeftPage = true;
});

// Ctrl+S (Cmd+S on a Mac) saves, like in any editor, instead of saving the web page.
useEventListener(window, 'keydown', (event: KeyboardEvent) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
    event.preventDefault();
    void saveShow();
  }
});
</script>

<template>
  <page-background />

  <page-container class="pb-16">
    <div class="d-flex flex-column ga-6 pb-16">
      <div>
        <v-btn prepend-icon="mdi-arrow-left" variant="text" @click="void goBack()">
          {{ t('showEditor.back') }}
        </v-btn>
      </div>

      <v-alert class="flex-0-1 align-self-center" type="error" v-if="isLoadError">
        {{ t('showEditor.loadFailed') }}
      </v-alert>

      <show-editor-skeleton v-else-if="isLoading || isLoadingTemplate || !show" />

      <template v-else>
        <show-editor-hero :show="show">
          <template #actions>
            <v-btn
              :disabled="isSaving || isDeleting"
              class="glass-panel"
              prepend-icon="mdi-cloud-search-outline"
              variant="tonal"
              @click="openTorrentsTab(show, templateUrl)"
            >
              {{ t('torrents.findTorrents') }}
            </v-btn>
            <v-btn
              :disabled="isSaving || isDeleting"
              class="glass-panel"
              prepend-icon="mdi-magnet"
              variant="tonal"
              @click="void addTorrent()"
            >
              {{ t('download.addTorrent') }}
            </v-btn>
            <template v-if="show.id">
              <v-btn
                :disabled="isSaving || isDeleting"
                :loading="isCheckingVideoFiles"
                class="glass-panel"
                prepend-icon="mdi-file-search-outline"
                variant="tonal"
                @click="void checkShow(show.id)"
              >
                {{ t('showEditor.checkVideoFiles') }}
              </v-btn>
              <v-btn
                :disabled="isSaving || isDeleting"
                :loading="isDeleting"
                class="glass-panel"
                color="error"
                prepend-icon="mdi-trash-can-outline"
                variant="tonal"
                @click="void deleteShow()"
              >
                {{ t('showEditor.deleteShow') }}
              </v-btn>
            </template>
            <v-btn
              :disabled="isSaving || isDeleting"
              class="glass-panel"
              prepend-icon="mdi-link-variant"
              variant="tonal"
              @click="void openTemplateDialog()"
              v-else
            >
              {{ t('showEditor.template.autofill') }}
            </v-btn>
          </template>
        </show-editor-hero>
        <show-editor v-model:show="show" :downloads="downloads" ref="editor">
          <template #torrent-actions="{ download }">
            <v-btn
              color="error"
              icon="mdi-trash-can"
              size="small"
              variant="text"
              @click="void cancelShowDownload(download)"
              v-tooltip:bottom="t('download.cancel')"
            />
          </template>
        </show-editor>
      </template>
    </div>
  </page-container>

  <show-editor-save-bar
    :can-discard="canDiscard"
    :episode-progress="episodeProgress"
    :has-changes="hasChanges"
    :is-deleting="isDeleting"
    :is-new="isNew"
    :is-saving="isSaving"
    @discard="void discardChanges()"
    @save="void saveShow()"
    v-if="show"
  />
</template>
