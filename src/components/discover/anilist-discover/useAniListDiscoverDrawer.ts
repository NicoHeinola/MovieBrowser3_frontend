import { useDiscoverDrawer } from '@/composables/discover/useDiscoverDrawer';
import { AniListDiscoverQueryKey } from '@/enums/discover/aniListDiscoverQueryKey';
import { aniListAnimeService } from '@/services/discover/aniListAnimeService';
import { getAniListDiscoverDetails } from './details/getAniListDiscoverDetails';

/**
 * The Anime tab's drawer: one anime with its facts, related anime and recommendations.
 * @returns The drawer's open state and anime, the anime's details, and `openShow`.
 */
export const useAniListDiscoverDrawer = () =>
  useDiscoverDrawer({
    queryKey: [AniListDiscoverQueryKey.AniListDiscoverDetails],
    getDetails: async (sourceId) => getAniListDiscoverDetails(await aniListAnimeService.get(Number(sourceId))),
  });
