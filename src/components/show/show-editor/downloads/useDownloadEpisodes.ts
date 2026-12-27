import type { EpisodeFormData } from '../entries/EpisodeFormData';
import type { ShowEntryFormData } from '../entries/ShowEntryFormData';
import type {
  DownloadFilePickerInput,
  DownloadFilePickerSource,
  PickedDownloadFiles,
} from './downloadFilePickerDialogProps';
import { useI18n } from 'vue-i18n';

import { useDialog } from '@/composables/common/dialog/useDialog';
import { useCommonSnackbar } from '@/composables/common/snackbar/useCommonSnackbar';
import { getEpisodeNameFromFilename } from '../video-files/getEpisodeNameFromFilename';
import DownloadFilePickerDialog from './DownloadFilePickerDialog.vue';
import { getDownloadFileName } from './getDownloadFileName';

/**
 * Makes episodes from torrent files, for a season's "Add from torrent" button and a torrent's "Pick files" button.
 * @returns `addDownloadEpisodes`.
 */
export const useDownloadEpisodes = () => {
  const dialog = useDialog();
  const { showSuccessSnackbar } = useCommonSnackbar();
  const { t } = useI18n();

  /**
   * Lets the user pick torrent files and adds an episode for each, in the order the picker shows them. They download
   * into their episodes once the show is saved.
   * @param entry - The season or movie that gets the episodes.
   * @param sources - The torrents to pick from.
   * @returns The new episodes, none when the user cancels.
   */
  const addDownloadEpisodes = async (
    entry: ShowEntryFormData,
    sources: DownloadFilePickerSource[],
  ): Promise<EpisodeFormData[]> => {
    const picked = await dialog.showDialog<PickedDownloadFiles, DownloadFilePickerInput>({
      component: DownloadFilePickerDialog,
      props: { sources, targetName: entry.name },
    });

    if (!picked?.files.length) {
      return [];
    }

    const episodes = (entry.episodes ??= []);
    const nextEpisodes: EpisodeFormData[] = picked.files.map((file, index) => ({
      name: getEpisodeNameFromFilename(getDownloadFileName(file.path)),
      download: { id: picked.download.id, file_index: file.index, path: file.path },
      sequence_number: episodes.length + index,
    }));

    episodes.push(...nextEpisodes);
    showSuccessSnackbar(t('show.episodesAdded', { count: nextEpisodes.length }));

    return nextEpisodes;
  };

  return { addDownloadEpisodes };
};
