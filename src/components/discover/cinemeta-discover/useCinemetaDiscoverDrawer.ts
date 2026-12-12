import type { CinemetaType } from '@/enums/discover/CinemetaType';

import { useDiscoverDrawer } from '@/composables/discover/useDiscoverDrawer';
import { CinemetaDiscoverQueryKey } from '@/enums/discover/cinemetaDiscoverQueryKey';
import { cinemetaMetaService } from '@/services/discover/cinemetaMetaService';
import { getCinemetaDiscoverDetails } from './details/getCinemetaDiscoverDetails';

/**
 * The Series or Movies tab's drawer: one title with its cast, crew and titles like it.
 * @param type - Whether the tab lists series or movies.
 * @returns The drawer's open state and title, the title's details, and `openShow`.
 */
export const useCinemetaDiscoverDrawer = (type: CinemetaType) =>
  useDiscoverDrawer({
    queryKey: [CinemetaDiscoverQueryKey.CinemetaDiscoverDetails, type],
    getDetails: async (sourceId) => getCinemetaDiscoverDetails(await cinemetaMetaService.get(type, sourceId)),
  });
