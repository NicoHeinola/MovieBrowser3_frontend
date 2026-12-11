import type { DownloadHandoffMessage } from '@/interfaces/download/DownloadHandoffMessage';
import type { MaybeRefOrGetter } from 'vue';
import { useEventListener } from '@vueuse/core';
import { onScopeDispose, toValue } from 'vue';
import { useRouter } from 'vue-router';

import { DOWNLOAD_HANDOFF_CHANNEL } from '@/data/download/downloadHandoffChannel';
import { TORRENTS_TARGET_SHOW_PARAM } from '@/data/torrent/torrentsTargetShowParam';

/**
 * The Torrents page in another tab, for finding torrents for a saved show. The editor stays open with its unsaved
 * changes. The torrents that the Torrents page adds to the show come back here (`useDownloadHandoff` sends them). This
 * tab answers once it has them, so the Torrents tab can close.
 * @param showId - The edited show, or null for a new show, which takes none.
 * @param onAdded - Takes the torrents that the Torrents page added to the show.
 * @returns `openTorrentsTab`.
 */
export const useTorrentsTab = (
  showId: MaybeRefOrGetter<number | null>,
  onAdded: (downloadIds: number[]) => Promise<void>,
) => {
  const router = useRouter();
  const channel = new BroadcastChannel(DOWNLOAD_HANDOFF_CHANNEL);

  /**
   * Opens the Torrents page in a new tab, searching for the show's title and adding to the show. Opened without
   * `noopener`, so the Torrents tab may close itself afterwards.
   * @param savedShowId - The show, which must be saved, since the Torrents page loads it.
   * @param title - The show's title to search for.
   * @returns Nothing.
   */
  const openTorrentsTab = (savedShowId: number, title: string): void => {
    const query = { [TORRENTS_TARGET_SHOW_PARAM]: String(savedShowId), q: title.trim() };

    window.open(router.resolve({ name: 'admin-torrents', query }).href, '_blank');
  };

  useEventListener(channel, 'message', async (event: MessageEvent<DownloadHandoffMessage>) => {
    const message = event.data;

    if (message.type !== 'added' || message.showId !== toValue(showId)) {
      return;
    }

    await onAdded(message.downloadIds);
    channel.postMessage({ type: 'followed', showId: message.showId } satisfies DownloadHandoffMessage);
  });

  onScopeDispose(() => {
    channel.close();
  });

  return { openTorrentsTab };
};
