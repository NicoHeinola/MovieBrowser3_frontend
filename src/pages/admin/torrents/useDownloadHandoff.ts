import type { DownloadHandoffMessage } from '@/interfaces/download/DownloadHandoffMessage';

import { DOWNLOAD_HANDOFF_CHANNEL } from '@/data/download/downloadHandoffChannel';

/** How long the Torrents tab waits for an editor tab to answer before it gives up. */
const ANSWER_TIMEOUT_MS = 1500;

/**
 * Hands downloads added on the Torrents page to the show editor tab they are for, such as the one whose "Find torrents"
 * button opened this tab. The editor tab follows them and answers. This tab then closes, and the browser shows the
 * editor tab again.
 * @returns `handOff`.
 */
export const useDownloadHandoff = () => {
  /**
   * Asks an open editor tab to follow the downloads, and waits for its answer.
   * @param editorId - The show's id, or a new show's draft key.
   * @param downloadIds - The added downloads.
   * @returns Whether an editor tab answered in time.
   */
  const askEditorTab = async (editorId: number | string, downloadIds: number[]): Promise<boolean> => {
    const channel = new BroadcastChannel(DOWNLOAD_HANDOFF_CHANNEL);

    const isAnswered = await new Promise<boolean>((resolve) => {
      const timeout = window.setTimeout(() => resolve(false), ANSWER_TIMEOUT_MS);

      channel.addEventListener('message', (event: MessageEvent<DownloadHandoffMessage>) => {
        if (event.data.type === 'followed' && event.data.editorId === editorId) {
          window.clearTimeout(timeout);
          resolve(true);
        }
      });

      channel.postMessage({ type: 'added', editorId, downloadIds } satisfies DownloadHandoffMessage);
    });

    channel.close();
    return isAnswered;
  };

  /**
   * Hands the downloads to an open editor tab, and closes this tab once that tab has them. The browser only closes a
   * tab that the editor opened: one that the user opened stays open.
   * @param editorId - The show's id, or a new show's draft key.
   * @param downloadIds - The added downloads.
   * @returns Whether an editor tab took them.
   */
  const handOff = async (editorId: number | string, downloadIds: number[]): Promise<boolean> => {
    const isTaken = await askEditorTab(editorId, downloadIds);

    if (isTaken) {
      window.close();
    }

    return isTaken;
  };

  return { handOff };
};
