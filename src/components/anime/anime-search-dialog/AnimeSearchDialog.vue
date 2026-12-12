<script setup lang="ts">
import type { AnimeSearchDialogProps } from './animeSearchDialogProps';
import type { AnimeSearchResult } from '@/interfaces/anime/AnimeSearchResult';

import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { BaseDialog } from '@/components/common/base-dialog';
import { CoverListItem } from '@/components/common/cover-list-item';
import { SearchResultList } from '@/components/common/search-result-list';
import { useAPIQuery } from '@/composables/common/api/useAPIQuery';
import { useDebouncedSearch } from '@/composables/common/search/useDebouncedSearch';
import { AnimeSearchQueryKey } from './animeSearchQueryKey';
import { useAnimeSearch } from './useAnimeSearch';

const props = defineProps<AnimeSearchDialogProps>();

const isDialogVisible = defineModel<boolean>({ required: true });

const { search, term, debouncedTerm, isWaiting } = useDebouncedSearch(props.initialSearch ?? '');
const { t } = useI18n();
const { searchAnime } = useAnimeSearch(props.source);

const animeQuery = useAPIQuery<AnimeSearchResult[]>({
  queryKey: [AnimeSearchQueryKey.SearchDialogAnime, props.source, debouncedTerm],
  queryFn: async () => await searchAnime(debouncedTerm.value),
  enabled: computed<boolean>(() => debouncedTerm.value !== ''),
  placeholderData: (previousData) => previousData,
});

const anime = computed<AnimeSearchResult[]>(() => animeQuery.data.value ?? []);
/** A failed search leaves the list empty; the error snackbar explains it, so it doesn't claim there's no match. */
const hasFailed = computed<boolean>(() => animeQuery.isError.value);
/** Loading while the typed term waits for the debounce too, so the old results don't pass for the new term's. */
const isLoading = computed<boolean>(() => term.value !== '' && (isWaiting.value || animeQuery.isFetching.value));

/**
 * Opens an anime's page in a new tab, to check it's the right season before picking it.
 * @param item - The anime.
 * @returns Nothing.
 */
const openAnime = (item: AnimeSearchResult): void => {
  window.open(item.url, '_blank', 'noopener');
};
</script>

<template>
  <base-dialog v-model="isDialogVisible" max-width="560px">
    <template #title> {{ t(`${props.source}.searchTitle`) }} </template>

    <template #default>
      <div class="d-flex flex-column ga-4">
        <v-text-field
          v-model="search"
          :label="t('animeSearch.searchLabel')"
          prepend-inner-icon="mdi-magnify"
          autofocus
          clearable
        />

        <!-- Nothing below the field until a name is typed. A failed search shows only the error snackbar, not a claim
           that nothing matches. -->
        <search-result-list
          :empty-text="hasFailed ? undefined : t(`${props.source}.noMatch`)"
          :is-empty="anime.length === 0"
          :loading="isLoading"
          v-if="term !== ''"
        >
          <cover-list-item
            v-for="item in anime"
            :image-url="item.imageUrl"
            :subtitle="item.details"
            :title="item.title"
            @click="props.close(item)"
            :key="item.id"
          >
            <template #append>
              <v-btn
                icon="mdi-open-in-new"
                size="small"
                variant="text"
                @click.stop="openAnime(item)"
                v-tooltip:bottom="t(`${props.source}.open`)"
              />
            </template>
          </cover-list-item>
        </search-result-list>
      </div>
    </template>

    <template #actions>
      <v-spacer />
      <v-btn variant="text" @click="props.close()"> {{ t('common.cancel') }} </v-btn>
    </template>
  </base-dialog>
</template>
