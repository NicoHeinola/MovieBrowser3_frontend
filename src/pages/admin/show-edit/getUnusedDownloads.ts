import type { Download } from '@/interfaces/api/models/Download';

import { isDownloadCompleted } from '@/utils/download/isDownloadCompleted';

/**
 * The downloads that no show uses yet, so cancelling them takes nothing from any show. A torrent added again can be a
 * download another show already picked files from, or a completed one.
 * @param downloads - The downloads.
 * @returns Those without a show that aren't completed.
 */
export const getUnusedDownloads = (downloads: Download[]): Download[] =>
  downloads.filter((download) => download.show === null && !isDownloadCompleted(download.status));
