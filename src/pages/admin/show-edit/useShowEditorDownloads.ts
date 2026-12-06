import type { ShowDraft } from '@/components/show/show-editor';
import type { Download } from '@/interfaces/api/models/Download';
import type { Ref } from 'vue';
import { useQueryClient } from '@tanstack/vue-query';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';

import { AddTorrentDialog } from '@/components/download/add-torrent-dialog';
import { useAPIQuery } from '@/composables/common/api/useAPIQuery';
import { useConfirmDialog } from '@/composables/common/dialog/useConfirmDialog';
import { useDialog } from '@/composables/common/dialog/useDialog';
import { useCommonSnackbar } from '@/composables/common/snackbar/useCommonSnackbar';
import { useDownloadCancel } from '@/composables/download/useDownloadCancel';
import { TORRENTS_TARGET_SHOW_PARAM } from '@/data/torrent/torrentsTargetShowParam';
import { DownloadQueryKey } from '@/enums/download/downloadQueryKey';
import { downloadService } from '@/services/download/downloadService';
import { getPollInterval } from '@/utils/common/query/getPollInterval';
import { getQueryStrings } from '@/utils/common/route/getQueryStrings';
import { isDownloadActive } from '@/utils/download/isDownloadActive';
import { getPrimaryTitle } from '@/utils/show/getPrimaryTitle';
import { getUnfinishedDownloadIds } from './getUnfinishedDownloadIds';
import { getUnusedDownloads } from './getUnusedDownloads';
import { removeDownloadPicks } from './removeDownloadPicks';
import { useDownloadHandoffReceiver } from './useDownloadHandoffReceiver';

/** How often a torrent is read again while it moves. */
const DOWNLOAD_POLL_INTERVAL_MS = 2000;

/** What the torrents need from the show editor page and `useShowEditor`. */
export interface ShowEditorDownloadsOptions {
  /** The edited show's id, or null for a show not created yet. */
  showId: Readonly<Ref<number | null>>;
  show: Readonly<Ref<ShowDraft | null>>;
  hasChanges: Readonly<Ref<boolean>>;
  /** Loads the show again and starts the draft over from it. */
  reload: () => Promise<void>;
}

/**
 * The torrents of the show editor: which ones it follows, adding and cancelling them, and the Torrents page tab. It
 * follows the torrents in the link (`?download=`), so a reload keeps them. It also takes the torrents that the Torrents
 * page adds to this show in another tab.
 * @param options - The edited show and its draft.
 * @returns The followed torrents and what can be done with them.
 */
export const useShowEditorDownloads = (options: ShowEditorDownloadsOptions) => {
  const { showId, show, hasChanges, reload } = options;
  const queryClient = useQueryClient();
  const route = useRoute();
  const router = useRouter();
  const dialog = useDialog();
  const { confirm } = useConfirmDialog();
  const { showWarningSnackbar } = useCommonSnackbar();
  const { cancelDownload, cancelDownloadsWithoutDialog } = useDownloadCancel();
  const { t } = useI18n();

  const isNew = computed<boolean>(() => showId.value === null);

  /**
   * Whether a torrent can be cancelled now. A created show loads again after a cancel, which would lose unsaved changes.
   * A new show has nothing to load.
   */
  const canCancelDownload = computed<boolean>(() => isNew.value || !hasChanges.value);

  /**
   * The torrents whose files can be picked for episodes, newest first: those the editor was opened with or that were
   * added in it (kept in the link), and those the show's episodes still wait for, so they show their files' progress.
   */
  const downloadIds = computed<number[]>(() => {
    const linkedIds = getQueryStrings(route.query.download)
      .map(Number)
      .filter((id) => Number.isInteger(id) && id > 0);
    const waitedIds = getUnfinishedDownloadIds(show.value?.entries ?? []);

    return [...new Set([...linkedIds, ...waitedIds])].toSorted((a, b) => b - a);
  });

  const downloadsQuery = useAPIQuery<Download[]>({
    queryKey: [DownloadQueryKey.ShowEditorDownloads, downloadIds],
    queryFn: async () => await downloadService.list({ filter: { id: downloadIds.value }, include: 'files' }),
    // Without ids the backend would list every download
    enabled: () => downloadIds.value.length > 0,
    // Follow them while any moves: a magnet's file list comes from peers first, then files download and import
    refetchInterval: (query) =>
      getPollInterval(
        query.state,
        (downloads) => downloads.some((download) => isDownloadActive(download.status)),
        DOWNLOAD_POLL_INTERVAL_MS,
      ),
    // Adding or cancelling a torrent changes the ids: keep the others on screen until the new list arrives
    placeholderData: (previousData) => previousData,
    staleTime: 0,
  });

  // The placeholder data can still hold a torrent that was just cancelled
  const downloads = computed<Download[]>(
    () => downloadsQuery.data.value?.filter((download) => downloadIds.value.includes(download.id)) ?? [],
  );

  /**
   * Puts added torrents next to the editor's others, in the link, so their files can be picked for episodes. A torrent
   * that is there already stays there once: adding a torrent again checks the same download again.
   * @param addedIds - The added torrents' download ids.
   * @returns Nothing.
   */
  const follow = async (addedIds: number[]): Promise<void> => {
    const download = [...new Set([...getQueryStrings(route.query.download), ...addedIds.map(String)])];

    await router.replace({ query: { ...route.query, download } });
  };

  /**
   * Takes cancelled torrents out of the link, so the editor stops following them.
   * @param removedIds - Their download ids.
   * @returns Nothing.
   */
  const unfollow = async (removedIds: number[]): Promise<void> => {
    const download = getQueryStrings(route.query.download).filter((id) => !removedIds.includes(Number(id)));

    await router.replace({ query: { ...route.query, download } });
  };

  /**
   * Adds a torrent pasted as a magnet link, such as one from nyaa.
   * @returns Nothing.
   */
  const addTorrent = async (): Promise<void> => {
    const addedId = await dialog.showDialog<number>({ component: AddTorrentDialog });

    if (addedId !== undefined) {
      await follow([addedId]);
    }
  };

  /**
   * Opens the Torrents page in a new tab, searching for the show's title and adding to the show, so the editor keeps its
   * unsaved changes. The torrents added there come back through `useDownloadHandoffReceiver`. Opened without
   * `noopener`, so the Torrents tab may close itself afterwards.
   * @param savedShowId - The show, which must be saved, since the Torrents page loads it.
   * @returns Nothing.
   */
  const findTorrents = (savedShowId: number): void => {
    const query = { [TORRENTS_TARGET_SHOW_PARAM]: String(savedShowId), q: getPrimaryTitle(show.value, '').trim() };

    window.open(router.resolve({ name: 'admin-torrents', query }).href, '_blank');
  };

  /**
   * Brings the draft up to date after a torrent was cancelled. A created show loads again, as the cancel can have
   * removed episodes. A new show keeps its draft, without the torrent's picks, so a save doesn't send them.
   * @param downloadId - The cancelled torrent.
   * @returns Nothing.
   */
  const forgetDownload = async (downloadId: number): Promise<void> => {
    if (isNew.value) {
      removeDownloadPicks(show.value?.entries ?? [], downloadId);
      return;
    }

    await reload();
  };

  /**
   * Cancels one of the show's torrents through the cancel dialog, such as one added by mistake.
   * @param download - The torrent.
   * @returns Nothing.
   */
  const cancelShowDownload = async (download: Download): Promise<void> => {
    if (!canCancelDownload.value) {
      showWarningSnackbar(t('download.saveBeforeCancel'));
      return;
    }

    const isCancelled = await cancelDownload(download);

    if (!isCancelled) {
      return;
    }

    await forgetDownload(download.id);
    await unfollow([download.id]);
  };

  /**
   * Asks whether to cancel the torrents of a new show that is thrown away, as nothing else would use them. It only
   * asks about torrents no show uses. A created show keeps its torrents.
   * @returns Whether the user can go on: false when a cancel failed, so they can try again.
   */
  const offerUnusedDownloadCancel = async (): Promise<boolean> => {
    if (!isNew.value) {
      return true;
    }

    const unusedDownloads = getUnusedDownloads(downloads.value);
    const count = unusedDownloads.length;

    if (count === 0) {
      return true;
    }

    const isConfirmed = await confirm({
      message: t('showEditor.cancelTorrentsConfirm', { count }, count),
      confirmText: t('showEditor.cancelTorrents', count),
      confirmColor: 'error',
      cancelText: t('showEditor.keepTorrents', count),
    });

    if (!isConfirmed) {
      return true;
    }

    const unusedIds = unusedDownloads.map((download) => download.id);
    const cancelledIds = await cancelDownloadsWithoutDialog(unusedIds);

    await unfollow(cancelledIds);

    return cancelledIds.length === count;
  };

  /**
   * Reads the torrents again after a save. A download's status follows its picks, which the save just sent: picks start
   * it, so the active count changes too.
   * @returns Nothing.
   */
  const refreshAfterSave = (): void => {
    if (downloadIds.value.length === 0) {
      return;
    }

    void downloadsQuery.refetch();
    void queryClient.invalidateQueries({ queryKey: [DownloadQueryKey.ActiveDownloadCount] });
  };

  useDownloadHandoffReceiver(showId, follow);

  return {
    downloads,
    addTorrent,
    findTorrents,
    cancelShowDownload,
    offerUnusedDownloadCancel,
    refreshAfterSave,
  };
};
