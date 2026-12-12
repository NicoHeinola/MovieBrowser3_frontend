<script setup lang="ts" generic="TExtra extends string = never">
import type { ShowQueryKey } from '@/enums/show/showQueryKey';
import type { Show } from '@/interfaces/api/models/Show';
import type { PaginatedResponse } from '@/interfaces/api/responses/PaginatedResponse';

import { computed, watch } from 'vue';
import { useI18n } from 'vue-i18n';

import { SearchResultList } from '@/components/common/search-result-list';
import { ShowListItem } from '@/components/show/show-list-item';
import { useAPIQuery } from '@/composables/common/api/useAPIQuery';
import { useDebouncedSearch } from '@/composables/common/search/useDebouncedSearch';
import { showSortOptions } from '@/data/show/showSortOptions';
import { showService } from '@/services/show/showService';
import { getCategoryNames } from '@/utils/show/getCategoryNames';

const props = defineProps<{
  /** The caller's own query key for the shows. */
  queryKey: ShowQueryKey;
  disabled?: boolean;
}>();

defineSlots<{
  /** Rows before the shows, also while shows load. Their values are the picker's extra choices. */
  prepend?: () => unknown;
}>();

/**
 * The list's selection: empty, or the one picked show's id or extra choice of the prepend rows. It is an array because
 * the list's selection is one.
 */
const selected = defineModel<(number | TExtra)[]>({ required: true });

/** How many shows the list offers: the newest ones before a name is typed, the best matches after. */
const SHOW_COUNT = 8;

const { search, term, debouncedTerm, isWaiting } = useDebouncedSearch();
const { t } = useI18n();

const showsQuery = useAPIQuery<PaginatedResponse<Show>>({
  queryKey: [props.queryKey, debouncedTerm],
  queryFn: async () =>
    await showService.list({
      // A new season usually goes into a show added lately, so those come first until a name is typed
      filter: debouncedTerm.value ? { search: debouncedTerm.value } : undefined,
      sort: debouncedTerm.value ? showSortOptions[0].value : '-created_at',
      page: { number: 1, size: SHOW_COUNT },
    }),
  placeholderData: (previousData) => previousData,
});

const shows = computed<Show[]>(() => showsQuery.data.value?.data ?? []);
/** Loading while the typed term waits for the debounce too, so the old results don't pass for the new term's. */
const isLoading = computed<boolean>(() => isWaiting.value || showsQuery.isFetching.value);

// A picked show that drops out of the results can't be seen any more, so it can't stay picked either
watch(shows, (current) => {
  const [picked] = selected.value;

  if (typeof picked === 'number' && !current.some((show) => show.id === picked)) {
    selected.value = [];
  }
});
</script>

<template>
  <v-text-field
    v-model="search"
    :label="t('download.searchShows')"
    prepend-inner-icon="mdi-magnify"
    autofocus
    clearable
  />

  <search-result-list
    v-model:selected="selected"
    :disabled="props.disabled"
    :empty-text="term === '' ? undefined : t('show.noMatchingShows')"
    :is-empty="shows.length === 0"
    :loading="isLoading"
  >
    <template #prepend v-if="$slots.prepend">
      <slot name="prepend" />
    </template>

    <show-list-item
      v-for="show in shows"
      :show="show"
      :subtitle="getCategoryNames(show)"
      :value="show.id"
      color="primary"
      rounded="lg"
      :key="show.id"
    />
  </search-result-list>
</template>
