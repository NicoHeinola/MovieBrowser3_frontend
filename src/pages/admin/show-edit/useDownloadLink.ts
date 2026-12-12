import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { getQueryNumber } from '@/utils/common/route/getQueryNumber';
import { getQueryStrings } from '@/utils/common/route/getQueryStrings';

/**
 * The torrents in the show editor's link (`?download=`). Other pages open the editor with a torrent through it, and a
 * reload keeps the torrents added in the editor.
 * @returns The torrents in the link, and adding and removing them.
 */
export const useDownloadLink = () => {
  const route = useRoute();
  const router = useRouter();

  /** The download ids in the link. */
  const linkedIds = computed<number[]>(() =>
    getQueryStrings(route.query.download)
      .map((value) => getQueryNumber(value))
      // Download ids start at 1, so 0 is not a download either
      .filter((id): id is number => id !== null && id !== 0),
  );

  /**
   * Puts the download ids in the link, in place of the ones there.
   * @param downloadIds - The download ids.
   * @returns Nothing.
   */
  const setLinkedIds = async (downloadIds: number[]): Promise<void> => {
    await router.replace({ query: { ...route.query, download: downloadIds.map(String) } });
  };

  /**
   * Adds torrents to the link. A torrent that is there already stays there once.
   * @param addedIds - Their download ids.
   * @returns Nothing.
   */
  const addToLink = async (addedIds: number[]): Promise<void> => {
    await setLinkedIds([...new Set([...linkedIds.value, ...addedIds])]);
  };

  /**
   * Takes torrents out of the link.
   * @param removedIds - Their download ids.
   * @returns Nothing.
   */
  const removeFromLink = async (removedIds: number[]): Promise<void> => {
    await setLinkedIds(linkedIds.value.filter((id) => !removedIds.includes(id)));
  };

  return { linkedIds, addToLink, removeFromLink };
};
