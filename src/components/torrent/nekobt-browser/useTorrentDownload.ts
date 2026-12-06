import type { DownloadableTorrent } from './download-dialog/DownloadableTorrent';
import type { Show } from '@/interfaces/api/models/Show';
import type { MaybeRefOrGetter } from 'vue';
import { computed, toValue } from 'vue';
import { useI18n } from 'vue-i18n';

import { useDialog } from '@/composables/common/dialog/useDialog';
import { useDownloadCreate } from '@/composables/download/useDownloadCreate';
import { getPrimaryTitle } from '@/utils/show/getPrimaryTitle';
import DownloadIntoShowDialog from './download-dialog/DownloadIntoShowDialog.vue';
import { getTorrentDownloadRequest } from './getTorrentDownloadRequest';
import { useDownloadHandoff } from './useDownloadHandoff';

/**
 * What downloading torrents means on this page. With a target show, torrents go straight into it, and its editor gets
 * them. Without one, a dialog asks which show they go into.
 * @param targetShow - The show torrents go into straight away, or null to ask each time.
 * @returns The busy flag, the download button's hint and the ways to download.
 */
export const useTorrentDownload = (targetShow: MaybeRefOrGetter<Show | null>) => {
  const dialog = useDialog();
  const { createDownloads, isCreating } = useDownloadCreate();
  const { handOff } = useDownloadHandoff();
  const { t } = useI18n();

  /** The hint of a download button: the target show it adds to, or the show picker. */
  const downloadHint = computed<string>(() => {
    const show = toValue(targetShow);

    return show ? t('torrents.addToShow', { show: getPrimaryTitle(show) }) : t('download.addToShow');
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
   * Hands the torrents to qBittorrent and gives them to the target show's editor. This page then closes or leaves.
   * @param torrents - The torrents.
   * @returns Nothing.
   */
  const addToTargetShow = async (torrents: DownloadableTorrent[]): Promise<void> => {
    const show = toValue(targetShow);

    if (!show || isCreating.value) {
      return;
    }

    const downloadIds = await createDownloads(torrents.map((torrent) => getTorrentDownloadRequest(torrent)));

    // Every one failed: each said why in its snackbar, and they stay checked to try again
    if (downloadIds.length > 0) {
      await handOff(show.id, downloadIds);
    }
  };

  /**
   * Downloads the torrents: straight into the target show, or through the show picker.
   * @param torrents - The torrents.
   * @returns Nothing.
   */
  const download = async (torrents: DownloadableTorrent[]): Promise<void> => {
    await (toValue(targetShow) ? addToTargetShow(torrents) : pickShow(torrents));
  };

  return { isCreating, downloadHint, pickShow, addToTargetShow, download };
};
