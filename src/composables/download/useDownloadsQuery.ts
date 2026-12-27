import type { APIQueryOptions } from '@/composables/common/api/useAPIQuery';
import type { Download } from '@/interfaces/api/models/Download';
import type { MaybeRefOrGetter } from 'vue';

import { computed, toValue } from 'vue';

import { useAPIQuery } from '@/composables/common/api/useAPIQuery';
import { DownloadQueryKey } from '@/enums/download/downloadQueryKey';
import { downloadService } from '@/services/download/downloadService';
import { getPollInterval } from '@/utils/common/query/getPollInterval';
import { isDownloadActive } from '@/utils/download/isDownloadActive';

/** How often the list is read again while a download moves, so its progress does too. */
const POLL_INTERVAL_MS = 3000;

/**
 * Every download. The Downloads list and its count share this query, so the API is called once for both.
 * It reads again while a download moves.
 * @param isEnabled - Whether to read it, such as only in the admin area.
 * @param apiOptions - How a failure is reported. Each caller decides for itself, though they share the query.
 * @returns The query.
 */
export const useDownloadsQuery = (isEnabled: MaybeRefOrGetter<boolean> = true, apiOptions: APIQueryOptions = {}) => {
  return useAPIQuery<Download[]>(
    {
      queryKey: [DownloadQueryKey.Downloads],
      queryFn: async () => await downloadService.list(),
      enabled: computed<boolean>(() => toValue(isEnabled)),
      refetchInterval: (query) =>
        getPollInterval(
          query.state,
          (downloads) => downloads.some((download) => isDownloadActive(download.status)),
          POLL_INTERVAL_MS,
        ),
      // Progress lives in qBittorrent: read it again each time the list or its count shows
      staleTime: 0,
    },
    apiOptions,
  );
};
