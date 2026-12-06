import type { Download } from '@/interfaces/api/models/Download';
import { useQueryClient } from '@tanstack/vue-query';
import { useI18n } from 'vue-i18n';

import { CancelDownloadDialog } from '@/components/download/cancel-download-dialog';
import { useDialog } from '@/composables/common/dialog/useDialog';
import { useCommonSnackbar } from '@/composables/common/snackbar/useCommonSnackbar';
import { DownloadQueryKey } from '@/enums/download/downloadQueryKey';
import { ShowQueryKey } from '@/enums/show/showQueryKey';
import { downloadService } from '@/services/download/downloadService';
import { getQueryKeyFilter } from '@/utils/common/query/getQueryKeyFilter';
import { isDownloadCompleted } from '@/utils/download/isDownloadCompleted';

/**
 * Cancels downloads, wherever a download shows. `cancelDownload` asks in the cancel dialog first, which stays open on a
 * failure. `cancelDownloadsWithoutDialog` is for a caller that has asked already. A done cancel gets its snackbar here.
 * @returns `cancelDownload` and `cancelDownloadsWithoutDialog`.
 */
export const useDownloadCancel = () => {
  const dialog = useDialog();
  const queryClient = useQueryClient();
  const { showAPIErrorSnackbar, showSuccessSnackbar } = useCommonSnackbar();
  const { t } = useI18n();

  /**
   * Reads the list of downloads and the active count again. Not the show editor's own query of the download, which
   * would now get a 404.
   * @returns Nothing.
   */
  const refreshDownloads = async (): Promise<void> => {
    await queryClient.invalidateQueries({ queryKey: [DownloadQueryKey.AdminDownloads] });
    await queryClient.invalidateQueries({ queryKey: [DownloadQueryKey.ActiveDownloadCount] });
  };

  /**
   * Asks before cancelling a download. A completed one is only removed from the list: its episodes have their videos.
   * @param download - The download.
   * @returns Whether it was cancelled. The list of downloads is read again here. The show editor uses the answer to
   * stop following the download.
   */
  const cancelDownload = async (download: Download): Promise<boolean> => {
    const isCancelled = await dialog.showDialog<boolean, { download: Download }>({
      component: CancelDownloadDialog,
      props: { download },
    });

    if (!isCancelled) {
      return false;
    }

    const isCompleted = isDownloadCompleted(download.status);
    const successMessage = isCompleted ? t('download.removed') : t('download.cancelled');

    showSuccessSnackbar(successMessage);

    await refreshDownloads();

    // It can have removed episodes. Only marked stale: no page that cancels shows a list of shows, and the show editor
    // loads its show again itself
    await queryClient.invalidateQueries({ ...getQueryKeyFilter(ShowQueryKey), refetchType: 'none' });

    return true;
  };

  /**
   * Cancels downloads without the cancel dialog. Their episodes stay. Each failure shows its own snackbar, and the
   * others still go.
   * @param downloadIds - The downloads.
   * @returns The ids of the cancelled ones.
   */
  const cancelDownloadsWithoutDialog = async (downloadIds: number[]): Promise<number[]> => {
    const cancelledIds: number[] = [];

    for (const downloadId of downloadIds) {
      try {
        await downloadService.remove(downloadId, false);
        cancelledIds.push(downloadId);
      } catch (error: unknown) {
        showAPIErrorSnackbar(error);
      }
    }

    if (cancelledIds.length > 0) {
      showSuccessSnackbar(t('download.cancelled'));
    }

    await refreshDownloads();

    return cancelledIds;
  };

  return { cancelDownload, cancelDownloadsWithoutDialog };
};
