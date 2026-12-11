import type { Download } from '@/interfaces/api/models/Download';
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
 * Offers to cancel the torrents of a new show that is thrown away, as nothing else would use them. It only asks about
 * torrents that no show uses.
 * @returns `offerUnusedDownloadCancel`.
 */
export const useUnusedDownloadCancel = () => {
  const { confirm } = useConfirmDialog();
  const { cancelDownloadsWithoutDialog } = useDownloadCancel();
  const { t } = useI18n();

  /**
   * Asks whether to cancel the unused torrents, and cancels them on yes.
   * @param downloads - The editor's torrents.
   * @returns The cancelled torrents, and whether a cancel failed.
   */
  const offerUnusedDownloadCancel = async (downloads: Download[]): Promise<UnusedDownloadCancelResult> => {
    const unusedIds = getUnusedDownloads(downloads).map((download) => download.id);
    const count = unusedIds.length;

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

    const cancelledIds = await cancelDownloadsWithoutDialog(unusedIds);

    return { cancelledIds, hasFailedCancel: cancelledIds.length < count };
  };

  return { offerUnusedDownloadCancel };
};
