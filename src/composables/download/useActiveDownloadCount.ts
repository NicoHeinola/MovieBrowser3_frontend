import type { ComputedRef, MaybeRefOrGetter } from 'vue';

import { computed } from 'vue';

import { useDownloadsQuery } from '@/composables/download/useDownloadsQuery';
import { isDownloadActive } from '@/utils/download/isDownloadActive';

/**
 * How many downloads are moving right now: fetching their file list, downloading or importing. It reads again while
 * one moves. Adding, cancelling or retrying a download, and saving a show's picks, read it again too.
 * A failed read says nothing: the count shows on every admin page, and most of them don't need qBittorrent.
 * @param isEnabled - Whether to read it, such as only in the admin area.
 * @returns The count, 0 until it is read.
 */
export const useActiveDownloadCount = (isEnabled: MaybeRefOrGetter<boolean> = true): ComputedRef<number> => {
  const downloadsQuery = useDownloadsQuery(isEnabled, { isSilent: true });

  return computed<number>(
    () => (downloadsQuery.data.value ?? []).filter((download) => isDownloadActive(download.status)).length,
  );
};
