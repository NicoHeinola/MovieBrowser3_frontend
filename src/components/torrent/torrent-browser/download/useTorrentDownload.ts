import type { DownloadableTorrent } from './DownloadableTorrent';
import type { TorrentTarget } from '@/interfaces/torrent/TorrentTarget';
import type { MaybeRefOrGetter } from 'vue';
import { computed, toValue } from 'vue';
import { useI18n } from 'vue-i18n';

import { useDialog } from '@/composables/common/dialog/useDialog';
import { useDownloadCreate } from '@/composables/download/useDownloadCreate';
import DownloadIntoShowDialog from './DownloadIntoShowDialog.vue';
import { getTorrentDownloadRequest } from './getTorrentDownloadRequest';

/**
 * What downloading torrents means on this page. With a target, torrents go straight into it, and the target gives them
 * to the editor that takes them. Without one, a dialog asks which show they go into.
 * @param target - Where torrents go straight away, or null to ask each time.
 * @returns The busy flag, the download button's hint and the ways to download.
 */
export const useTorrentDownload = (target: MaybeRefOrGetter<TorrentTarget | null>) => {
  const dialog = useDialog();
  const { createDownloads, isCreating } = useDownloadCreate();
  const { t } = useI18n();

  /** The hint of a download button: the target it adds to, or the show picker. */
  const downloadHint = computed<string>(() => {
    const currentTarget = toValue(target);

    if (currentTarget) {
      return t(currentTarget.isNewShow ? 'torrents.addToNewShow' : 'torrents.addToShow', { show: currentTarget.name });
    }

    return t('download.addToShow');
  });

  /**
   * Opens the dialog that sends the torrents into a show that the user picks. The dialog opens that show's editor.
   * @param torrents - The torrents.
   * @returns Nothing.
   */
  const pickShow = async (torrents: DownloadableTorrent[]): Promise<void> => {
    await dialog.showDialog<void, { torrents: DownloadableTorrent[] }>({
      component: DownloadIntoShowDialog,
      props: { torrents },
    });
  };

  /**
   * Hands the torrents to qBittorrent and gives the new downloads to the target.
   * @param torrents - The torrents.
   * @returns Nothing.
   */
  const addToTarget = async (torrents: DownloadableTorrent[]): Promise<void> => {
    const currentTarget = toValue(target);

    if (!currentTarget || isCreating.value) {
      return;
    }

    const downloadIds = await createDownloads(torrents.map((torrent) => getTorrentDownloadRequest(torrent)));

    // Every one failed: each said why in its snackbar, and they stay checked to try again
    if (downloadIds.length === 0) {
      return;
    }

    await currentTarget.add(downloadIds);
  };

  /**
   * Downloads the torrents: straight into the target, or through the show picker.
   * @param torrents - The torrents.
   * @returns Nothing.
   */
  const download = async (torrents: DownloadableTorrent[]): Promise<void> => {
    await (toValue(target) ? addToTarget(torrents) : pickShow(torrents));
  };

  return { isCreating, downloadHint, pickShow, addToTarget, download };
};
