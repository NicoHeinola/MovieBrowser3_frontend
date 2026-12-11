import type { EntryWithEpisodeDownloads } from '@/components/show/show-editor';
import type { Download } from '@/interfaces/api/models/Download';
import type { MaybeRefOrGetter, Ref } from 'vue';
import { useQueryClient } from '@tanstack/vue-query';
import { computed, toValue } from 'vue';

import { useAPIQuery } from '@/composables/common/api/useAPIQuery';
import { DownloadQueryKey } from '@/enums/download/downloadQueryKey';
import { downloadService } from '@/services/download/downloadService';
import { getPollInterval } from '@/utils/common/query/getPollInterval';
import { isDownloadActive } from '@/utils/download/isDownloadActive';
import { getUnfinishedDownloadIds } from './getUnfinishedDownloadIds';

/** How often a torrent is read again while it moves. */
const DOWNLOAD_POLL_INTERVAL_MS = 2000;

/**
 * Reads the show editor's torrents with their files, and reads them again while any moves.
 * @param linkedIds - The torrents in the editor's link.
 * @param entries - The draft's entries, whose episodes may wait for torrents too.
 * @returns The torrents, and a refresh for after a save.
 */
export const useShowEditorDownloads = (
  linkedIds: Readonly<Ref<number[]>>,
  entries: MaybeRefOrGetter<EntryWithEpisodeDownloads[]>,
) => {
  const queryClient = useQueryClient();

  /**
   * The torrents whose files can be picked for episodes, newest first: those in the link, and those the episodes still
   * wait for, so they show their files' progress.
   */
  const downloadIds = computed<number[]>(() => {
    const waitedIds = getUnfinishedDownloadIds(toValue(entries));

    return [...new Set([...linkedIds.value, ...waitedIds])].toSorted((a, b) => b - a);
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

  return { downloads, refreshAfterSave };
};
