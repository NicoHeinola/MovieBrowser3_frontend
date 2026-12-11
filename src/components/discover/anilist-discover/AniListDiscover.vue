<script setup lang="ts">
import type { DiscoverShow } from '@/interfaces/discover/DiscoverShow';

import { DiscoverRows } from '@/components/discover/discover-rows';
import { useAPIQuery } from '@/composables/common/api/useAPIQuery';
import { aniListAnimeService } from '@/services/discover/aniListAnimeService';
import { AniListDiscoverQueryKey } from './aniListDiscoverQueryKey';
import { getAniListDiscoverShow } from './getAniListDiscoverShow';
import { ANILIST_DISCOVER_ROWS } from './rows/aniListDiscoverRows';
import { getAniListDiscoverRowQuery } from './rows/getAniListDiscoverRowQuery';

// One query for every row, as the home page loads its rows: when AniList is down, that is one error, not one per row
const rowsQuery = useAPIQuery<DiscoverShow[][]>({
  queryKey: [AniListDiscoverQueryKey.AniListDiscoverRows],
  queryFn: async () =>
    await Promise.all(
      ANILIST_DISCOVER_ROWS.map(async (row) => {
        const response = await aniListAnimeService.list(getAniListDiscoverRowQuery(row));

        return response.data.map((anime) => getAniListDiscoverShow(anime));
      }),
    ),
});
</script>

<template>
  <discover-rows
    :loading="rowsQuery.isLoading.value"
    :rows="ANILIST_DISCOVER_ROWS"
    :shows="rowsQuery.data.value ?? []"
  />
</template>
