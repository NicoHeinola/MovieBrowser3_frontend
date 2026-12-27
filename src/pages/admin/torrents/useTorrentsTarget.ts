import type { Show } from '@/interfaces/api/models/Show';
import type { TorrentTarget } from '@/interfaces/torrent/TorrentTarget';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';

import { useAPIQuery } from '@/composables/common/api/useAPIQuery';
import { TORRENTS_DRAFT_PARAMS } from '@/data/torrent/torrentsDraftParams';
import { TORRENTS_TARGET_SHOW_PARAM } from '@/data/torrent/torrentsTargetShowParam';
import { ShowQueryKey } from '@/enums/show/showQueryKey';
import { showService } from '@/services/show/showService';
import { getQueryNumber } from '@/utils/common/route/getQueryNumber';
import { getQueryString } from '@/utils/common/route/getQueryString';
import { getPrimaryTitle } from '@/utils/show/getPrimaryTitle';
import { useDownloadHandoff } from './useDownloadHandoff';

/**
 * The Torrents page's target, from its URL. `show` names a show of the library. The `draft` params describe a new show
 * that is open in the show editor, unsaved. The show editor's "Find torrents" sets either, and the discover drawer's
 * sets `show`.
 * @returns The target, or null without one or until it loads, and `clearTarget`.
 */
export const useTorrentsTarget = () => {
  const route = useRoute();
  const router = useRouter();
  const { handOff } = useDownloadHandoff();
  const { t } = useI18n();

  /** The id of the show torrents go into, from the URL; else null. */
  const targetShowId = computed<number | null>(() => {
    const id = getQueryNumber(route.query[TORRENTS_TARGET_SHOW_PARAM]);

    // Show ids start at 1, so 0 is not a show either
    return id === 0 ? null : id;
  });

  const targetShowQuery = useAPIQuery<Show>({
    queryKey: [ShowQueryKey.TorrentsTargetShow, targetShowId],
    queryFn: async () => await showService.get(targetShowId.value!),
    enabled: () => targetShowId.value !== null,
  });

  /**
   * A target that hands the downloads to the show's editor.
   * @param show - The show of the library.
   * @returns The target.
   */
  const getShowTarget = (show: Show): TorrentTarget => ({
    name: getPrimaryTitle(show),
    imageUrl: show.card_image_url,
    add: async (downloadIds: number[]) => {
      await handOff(show.id, downloadIds);

      // This tab can stay open, without an editor tab or as one the user opened: then it shows the editor itself
      if (!window.closed) {
        const query = { download: downloadIds.map(String) };
        await router.push({ name: 'admin-show-edit', params: { showId: show.id }, query });
      }
    },
  });

  /**
   * A target that hands the downloads to the editor tab of a new show.
   * @param draftKey - The key that the editor tab answers to.
   * @returns The target.
   */
  const getDraftTarget = (draftKey: string): TorrentTarget => ({
    name: getQueryString(route.query[TORRENTS_DRAFT_PARAMS.title]) || t('showEditor.newLabel'),
    imageUrl: getQueryString(route.query[TORRENTS_DRAFT_PARAMS.image]) || null,
    add: async (downloadIds: number[]) => {
      // The draft lives only in its tab, so an editor here would be a second new show
      if (await handOff(draftKey, downloadIds)) {
        return;
      }

      // The editor tab is gone, and the draft with it: start the new show again from its template
      const template = getQueryString(route.query[TORRENTS_DRAFT_PARAMS.template]);
      await router.push({ name: 'admin-show-new', query: { template, download: downloadIds.map(String) } });
    },
  });

  /** Where torrents go. None until the library's show loads. */
  const target = computed<TorrentTarget | null>(() => {
    // A show in the URL wins, so the page never has two targets
    if (targetShowId.value !== null) {
      const show: Show | undefined = targetShowQuery.data.value;
      return show ? getShowTarget(show) : null;
    }

    const draftKey = getQueryString(route.query[TORRENTS_DRAFT_PARAMS.key]);
    return draftKey ? getDraftTarget(draftKey) : null;
  });

  /**
   * Leaves the target: the download buttons ask which show again.
   * @returns Nothing.
   */
  const clearTarget = async (): Promise<void> => {
    const query = { ...route.query, [TORRENTS_TARGET_SHOW_PARAM]: undefined, [TORRENTS_DRAFT_PARAMS.key]: undefined };
    await router.replace({ query });
  };

  return { target, clearTarget };
};
