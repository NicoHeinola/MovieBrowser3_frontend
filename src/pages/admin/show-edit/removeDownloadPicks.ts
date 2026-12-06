import type { EntryWithEpisodeDownloads } from '@/components/show/show-editor';

/**
 * Takes the picks of one download off the draft's episodes, in place. The episodes stay, so a save doesn't pick files
 * of a download that was cancelled.
 * @param entries - The draft's entries.
 * @param downloadId - The cancelled download.
 * @returns Nothing.
 */
export const removeDownloadPicks = (entries: EntryWithEpisodeDownloads[], downloadId: number): void => {
  for (const episode of entries.flatMap((entry) => entry.episodes ?? [])) {
    if (episode.download?.id === downloadId) {
      episode.download = null;
    }
  }
};
