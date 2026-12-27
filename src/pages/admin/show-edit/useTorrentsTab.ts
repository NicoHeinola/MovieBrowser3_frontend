import type { ShowDraft } from '@/components/show/show-editor';
import type { DownloadHandoffMessage } from '@/interfaces/download/DownloadHandoffMessage';
import type { MaybeRefOrGetter } from 'vue';
import type { LocationQueryRaw } from 'vue-router';
import { useEventListener } from '@vueuse/core';
import { onScopeDispose, toValue } from 'vue';
import { useRouter } from 'vue-router';

import { DOWNLOAD_HANDOFF_CHANNEL } from '@/data/download/downloadHandoffChannel';
import { TORRENTS_DRAFT_PARAMS } from '@/data/torrent/torrentsDraftParams';
import { TORRENTS_SITE_PARAM } from '@/data/torrent/torrentsSiteParam';
import { TORRENTS_TARGET_SHOW_PARAM } from '@/data/torrent/torrentsTargetShowParam';
import { getPrimaryTitle } from '@/utils/show/getPrimaryTitle';
import { getShowTorrentSite } from './getShowTorrentSite';

/**
 * The Torrents page in another tab, for finding torrents for the edited show. The editor stays open with its unsaved
 * changes. The torrents that the Torrents page adds to the show come back here (`useDownloadHandoff` sends them). This
 * tab answers once it has them, so the Torrents tab can close.
 * @param showId - The edited show, or null for a new show.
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
   * Names this editor while its show has no id. It stays valid after the first save, as a Torrents tab
   * opened before the save still uses it.
   */
  const draftKey = Math.random().toString(36).slice(2);

  /**
   * The query params that say where the Torrents page puts its torrents.
   * @param show - The show in the editor.
   * @param title - Its primary title.
   * @param templateUrl - The page a new show was filled in from, or empty.
   * @returns The params: the show's id, or what the page needs to know of a new show.
   */
  const getTargetQuery = (show: ShowDraft, title: string, templateUrl: string): LocationQueryRaw => {
    const id = toValue(showId);

    // Not the draft's own id: a first save that failed halfway gives it one, while this page is still the new show's
    if (id !== null) {
      return { [TORRENTS_TARGET_SHOW_PARAM]: String(id) };
    }

    return {
      [TORRENTS_DRAFT_PARAMS.key]: draftKey,
      [TORRENTS_DRAFT_PARAMS.title]: title,
      [TORRENTS_DRAFT_PARAMS.image]: show.card_image_url,
      [TORRENTS_DRAFT_PARAMS.template]: templateUrl,
    };
  };

  /**
   * Opens the Torrents page in a new tab, searching the site that suits the show for its title and adding to the show.
   * Opened without `noopener`, so the Torrents tab may close itself afterwards.
   * @param show - The show in the editor.
   * @param templateUrl - The page a new show was filled in from, or empty.
   * @returns Nothing.
   */
  const openTorrentsTab = (show: ShowDraft, templateUrl: string): void => {
    const title = getPrimaryTitle(show, '').trim();
    const query = {
      ...getTargetQuery(show, title, templateUrl),
      q: title,
      [TORRENTS_SITE_PARAM]: getShowTorrentSite(show),
    };

    window.open(router.resolve({ name: 'admin-torrents', query }).href, '_blank');
  };

  useEventListener(channel, 'message', async (event: MessageEvent<DownloadHandoffMessage>) => {
    const message = event.data;

    if (message.type !== 'added' || (message.editorId !== toValue(showId) && message.editorId !== draftKey)) {
      return;
    }

    await onAdded(message.downloadIds);
    channel.postMessage({ type: 'followed', editorId: message.editorId } satisfies DownloadHandoffMessage);
  });

  onScopeDispose(() => {
    channel.close();
  });

  return { openTorrentsTab };
};
