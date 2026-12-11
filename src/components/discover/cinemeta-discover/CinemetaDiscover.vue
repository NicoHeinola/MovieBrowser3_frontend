<script setup lang="ts">
import type { CinemetaType } from '@/enums/discover/CinemetaType';
import type { DiscoverShow } from '@/interfaces/discover/DiscoverShow';

import { toRef } from 'vue';
import { DiscoverRows } from '@/components/discover/discover-rows';
import { useAPIQuery } from '@/composables/common/api/useAPIQuery';
import { cinemetaMetaService } from '@/services/discover/cinemetaMetaService';
import { CINEMETA_CATALOG_ROWS } from './cinemetaCatalogRows';
import { CinemetaDiscoverQueryKey } from './cinemetaDiscoverQueryKey';
import { getCinemetaDiscoverShow } from './getCinemetaDiscoverShow';

const props = defineProps<{
  /** Whether the rows list series or movies. */
  type: CinemetaType;
}>();

const type = toRef(props, 'type');

// One query for every row, as the home page loads its rows: when Cinemeta is down, that is one error, not one per row
const rowsQuery = useAPIQuery<DiscoverShow[][]>({
  queryKey: [CinemetaDiscoverQueryKey.CinemetaDiscoverRows, type],
  queryFn: async () =>
    await Promise.all(
      CINEMETA_CATALOG_ROWS.map(async (row) => {
        const response = await cinemetaMetaService.list({
          filter: { type: type.value, catalog: row.catalog },
          page: { number: 1 },
        });

        return response.data.map((meta) => getCinemetaDiscoverShow(meta));
      }),
    ),
});
</script>

<template>
  <discover-rows
    :loading="rowsQuery.isLoading.value"
    :rows="CINEMETA_CATALOG_ROWS"
    :shows="rowsQuery.data.value ?? []"
  />
</template>
