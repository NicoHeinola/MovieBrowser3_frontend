import type { Download } from '@/interfaces/api/models/Download';
import type { ComputedRef, MaybeRefOrGetter } from 'vue';

import { computed, toValue } from 'vue';

import { useAPIQuery } from '@/composables/common/api/useAPIQuery';
import { DownloadQueryKey } from '@/enums/download/downloadQueryKey';
import { downloadService } from '@/services/download/downloadService';
import { getPollInterval } from '@/utils/common/query/getPollInterval';
import { isDownloadActive } from '@/utils/download/isDownloadActive';

/** How often the count is read again while a download moves, as often as the Downloads list. */
const POLL_INTERVAL_MS = 3000;

/**
 * How many downloads are moving right now: fetching their file list, downloading or importing. It reads again while
 * one moves. Adding, cancelling or retrying a download, and saving a show's picks, read it again too.
 * @param isEnabled - Whether to read it, such as only in the admin area.
 * @returns The count, 0 until it is read.
 */
export const useActiveDownloadCount = (isEnabled: MaybeRefOrGetter<boolean> = true): ComputedRef<number> => {
  const downloadsQuery = useAPIQuery<Download[]>({
    queryKey: [DownloadQueryKey.ActiveDownloadCount],
    queryFn: async () => await downloadService.list(),
    enabled: computed<boolean>(() => toValue(isEnabled)),
    refetchInterval: (query) =>
      getPollInterval(
        query.state,
        (downloads) => downloads.some((download) => isDownloadActive(download.status)),
        POLL_INTERVAL_MS,
      ),
  });

  return computed<number>(
    () => (downloadsQuery.data.value ?? []).filter((download) => isDownloadActive(download.status)).length,
  );
};
