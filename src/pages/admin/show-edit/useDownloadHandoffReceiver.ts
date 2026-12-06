import type { DownloadHandoffMessage } from '@/interfaces/download/DownloadHandoffMessage';
import type { MaybeRefOrGetter } from 'vue';
import { useEventListener } from '@vueuse/core';
import { onScopeDispose, toValue } from 'vue';

import { DOWNLOAD_HANDOFF_CHANNEL } from '@/data/download/downloadHandoffChannel';

/**
 * Lets the show editor take downloads that the Torrents page added to its show in another tab (`useDownloadHandoff`).
 * It answers once it follows them, so the Torrents tab can close.
 * @param showId - The edited show, or null for a new show, which takes none.
 * @param follow - Follows the downloads in the editor.
 * @returns Nothing.
 */
export const useDownloadHandoffReceiver = (
  showId: MaybeRefOrGetter<number | null>,
  follow: (downloadIds: number[]) => Promise<void>,
): void => {
  const channel = new BroadcastChannel(DOWNLOAD_HANDOFF_CHANNEL);

  useEventListener(channel, 'message', async (event: MessageEvent<DownloadHandoffMessage>) => {
    const message = event.data;

    if (message.type !== 'added' || message.showId !== toValue(showId)) {
      return;
    }

    await follow(message.downloadIds);
    channel.postMessage({ type: 'followed', showId: message.showId } satisfies DownloadHandoffMessage);
  });

  onScopeDispose(() => {
    channel.close();
  });
};
