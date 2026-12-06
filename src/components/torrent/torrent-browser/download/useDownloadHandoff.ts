import type { DownloadHandoffMessage } from '@/interfaces/download/DownloadHandoffMessage';
import { useRouter } from 'vue-router';

import { DOWNLOAD_HANDOFF_CHANNEL } from '@/data/download/downloadHandoffChannel';

/** How long the Torrents tab waits for an editor tab to answer before it opens the editor itself. */
const ANSWER_TIMEOUT_MS = 1500;

/**
 * Hands downloads added on the Torrents page to the show editor. An editor tab of the show that is open, such as the
 * one whose "Find torrents" button opened this tab, follows them and answers. This tab then closes, and the browser
 * shows the editor tab again. Without an answer, this tab opens the editor itself.
 * @returns `handOff`.
 */
export const useDownloadHandoff = () => {
  const router = useRouter();

  /**
   * Asks an open editor tab of the show to follow the downloads, and waits for its answer.
   * @param showId - The show.
   * @param downloadIds - The added downloads.
   * @returns Whether an editor tab answered in time.
   */
  const askEditorTab = async (showId: number, downloadIds: number[]): Promise<boolean> => {
    const channel = new BroadcastChannel(DOWNLOAD_HANDOFF_CHANNEL);

    const isAnswered = await new Promise<boolean>((resolve) => {
      const timeout = window.setTimeout(() => resolve(false), ANSWER_TIMEOUT_MS);

      channel.addEventListener('message', (event: MessageEvent<DownloadHandoffMessage>) => {
        if (event.data.type === 'followed' && event.data.showId === showId) {
          window.clearTimeout(timeout);
          resolve(true);
        }
      });

      channel.postMessage({ type: 'added', showId, downloadIds } satisfies DownloadHandoffMessage);
    });

    channel.close();
    return isAnswered;
  };

  /**
   * Hands the downloads to the show's editor: to an open editor tab, closing this one, or by opening the editor here.
   * @param showId - The show.
   * @param downloadIds - The added downloads.
   * @returns Nothing.
   */
  const handOff = async (showId: number, downloadIds: number[]): Promise<void> => {
    if (await askEditorTab(showId, downloadIds)) {
      // A tab the editor opened closes; one the user opened stays open, so it opens the editor too
      window.close();

      if (window.closed) {
        return;
      }
    }

    await router.push({
      name: 'admin-show-edit',
      params: { showId },
      query: { download: downloadIds.map(String) },
    });
  };

  return { handOff };
};
