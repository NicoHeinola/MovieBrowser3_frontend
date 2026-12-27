import type { EntryWithEpisodeDownloads } from '@/components/show/show-editor';
import type { Download } from '@/interfaces/api/models/Download';

import { getUnfinishedDownloadIds } from './getUnfinishedDownloadIds';
import { getUnusedDownloads } from './getUnusedDownloads';

/**
 * The downloads that would do nothing after a save: no show uses them, and the draft picks none of their files.
 * @param downloads - The editor's downloads.
 * @param entries - The draft's entries.
 * @returns The downloads without picks.
 */
export const getUnpickedDownloads = (downloads: Download[], entries: EntryWithEpisodeDownloads[]): Download[] => {
  const pickedIds = new Set(getUnfinishedDownloadIds(entries));

  return getUnusedDownloads(downloads).filter((download) => !pickedIds.has(download.id));
};
