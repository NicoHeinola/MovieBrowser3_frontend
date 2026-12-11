import type { Download } from '@/interfaces/api/models/Download';
import type { Ref } from 'vue';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { useConfirmDialog } from '@/composables/common/dialog/useConfirmDialog';
import { useDownloadCancel } from '@/composables/download/useDownloadCancel';
import { getUnusedDownloads } from './getUnusedDownloads';

/** What an offer to cancel unused torrents did. */
export interface UnusedDownloadCancelResult {
  /** The torrents it cancelled. */
  cancelledIds: number[];
  /** Whether a cancel failed, so the user can try again. */
  hasFailedCancel: boolean;
}

/**
 * Offers to cancel the editor's torrents that no show uses, after a discard or when a new show is left. Nothing else
 * would use them.
 * @param downloads - The editor's torrents.
 * @returns Whether there are such torrents, and `offerUnusedDownloadCancel`.
 */
export const useUnusedDownloadCancel = (downloads: Readonly<Ref<Download[]>>) => {
  const { confirm } = useConfirmDialog();
  const { cancelDownloadsWithoutDialog } = useDownloadCancel();
  const { t } = useI18n();

  /** The editor's torrents that no show uses. */
  const unusedIds = computed<number[]>(() => getUnusedDownloads(downloads.value).map((download) => download.id));

  /** Whether a discard has torrents it can cancel. */
  const hasUnusedDownloads = computed<boolean>(() => unusedIds.value.length > 0);

  /**
   * Asks whether to cancel the unused torrents, and cancels them on yes.
   * @returns The cancelled torrents, and whether a cancel failed.
   */
  const offerUnusedDownloadCancel = async (): Promise<UnusedDownloadCancelResult> => {
    // The dialog awaits the user, so the list can change meanwhile: cancel the ones it asked about
    const askedIds = unusedIds.value;
    const count = askedIds.length;

    if (count === 0) {
      return { cancelledIds: [], hasFailedCancel: false };
    }

    const isConfirmed = await confirm({
      message: t('showEditor.cancelTorrentsConfirm', { count }, count),
      confirmText: t('showEditor.cancelTorrents', count),
      confirmColor: 'error',
      cancelText: t('showEditor.keepTorrents', count),
    });

    if (!isConfirmed) {
      return { cancelledIds: [], hasFailedCancel: false };
    }

    const cancelledIds = await cancelDownloadsWithoutDialog(askedIds);

    return { cancelledIds, hasFailedCancel: cancelledIds.length < count };
  };

  return { hasUnusedDownloads, offerUnusedDownloadCancel };
};
