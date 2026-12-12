import type { Show } from '@/interfaces/api/models/Show';
import type { ShowTemplate } from '@/interfaces/api/models/ShowTemplate';
import type { TorrentTarget } from '@/interfaces/torrent/TorrentTarget';
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { useAPIQuery } from '@/composables/common/api/useAPIQuery';
import { TORRENTS_NEW_SHOW_PARAM } from '@/data/torrent/torrentsNewShowParam';
import { TORRENTS_TARGET_SHOW_PARAM } from '@/data/torrent/torrentsTargetShowParam';
import { ShowQueryKey } from '@/enums/show/showQueryKey';
import { showService } from '@/services/show/showService';
import { showTemplateService } from '@/services/show/showTemplateService';
import { getQueryNumber } from '@/utils/common/route/getQueryNumber';
import { getQueryString } from '@/utils/common/route/getQueryString';
import { getPrimaryTitle } from '@/utils/show/getPrimaryTitle';
import { useDownloadHandoff } from './useDownloadHandoff';

/**
 * The Torrents page's target, from its URL. `show` names a show of the library, such as the show editor's "Find
 * torrents" sets. `new_show` names the page a new show is filled in from, such as the discover drawer's sets.
 * @returns The target, or null without one or until it loads, and `clearTarget`.
 */
export const useTorrentsTarget = () => {
  const route = useRoute();
  const router = useRouter();
  const { handOff } = useDownloadHandoff();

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

  /** The page a new show is filled in from, from the URL; else null. */
  const newShowUrl = computed<string | null>(() => getQueryString(route.query[TORRENTS_NEW_SHOW_PARAM]) || null);

  const newShowTemplateQuery = useAPIQuery<ShowTemplate>({
    queryKey: [ShowQueryKey.TorrentsNewShowTemplate, newShowUrl],
    queryFn: async () => await showTemplateService.get(newShowUrl.value!),
    // A show in the URL wins, so the page never has two targets
    enabled: () => newShowUrl.value !== null && targetShowId.value === null,
  });

  /**
   * A target that hands the downloads to the show's editor.
   * @param show - The show of the library.
   * @returns The target.
   */
  const getShowTarget = (show: Show): TorrentTarget => ({
    name: getPrimaryTitle(show),
    imageUrl: show.card_image_url,
    isNewShow: false,
    add: async (downloadIds: number[]) => await handOff(show.id, downloadIds),
  });

  /**
   * A target that opens the new show editor, filled in from the template, with the downloads.
   * @param template - The new show's template.
   * @returns The target.
   */
  const getNewShowTarget = (template: ShowTemplate): TorrentTarget => ({
    name: template.titles[0] ?? '',
    imageUrl: template.card_image_url,
    isNewShow: true,
    add: async (downloadIds: number[]) => {
      const query = { template: template.source_url, download: downloadIds.map(String) };
      await router.push({ name: 'admin-show-new', query });
    },
  });

  /** Where torrents go, from the loaded show or template. None until it loads. */
  const target = computed<TorrentTarget | null>(() => {
    // Checked first: the off template query still returns a cached template
    if (targetShowId.value !== null) {
      const show: Show | undefined = targetShowQuery.data.value;
      return show ? getShowTarget(show) : null;
    }

    const template: ShowTemplate | undefined = newShowTemplateQuery.data.value;
    return template ? getNewShowTarget(template) : null;
  });

  /**
   * Leaves the target: the download buttons ask which show again.
   * @returns Nothing.
   */
  const clearTarget = async (): Promise<void> => {
    const query = { ...route.query, [TORRENTS_TARGET_SHOW_PARAM]: undefined, [TORRENTS_NEW_SHOW_PARAM]: undefined };
    await router.replace({ query });
  };

  return { target, clearTarget };
};
