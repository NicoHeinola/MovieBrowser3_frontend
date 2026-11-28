<script setup lang="ts">
import type { TagType } from '@/enums/tag/TagType';
import type { Tag } from '@/interfaces/api/models/Tag';
import type { PaginatedResponse } from '@/interfaces/api/responses/PaginatedResponse';
import type { TagSearchState } from '@/utils/tag/getTagSearchState';

import { computed, nextTick, ref, useAttrs } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAPIQuery } from '@/composables/api/useAPIQuery';
import { TagQueryKey } from '@/enums/query/tagQueryKey';
import { tagService } from '@/services/tag/tagService';
import { createPendingTag } from '@/utils/tag/createPendingTag';
import { getTagSearchState } from '@/utils/tag/getTagSearchState';
import { isPendingTag } from '@/utils/tag/isPendingTag';

defineOptions({
  inheritAttrs: false,
});

const { type, multiple = false } = defineProps<{
  /** Which tags to list and create. */
  type: TagType;
  /** Whether more than one tag can be picked. Otherwise the field holds at most one. */
  multiple?: boolean;
}>();

/**
 * The picked tags. A new one typed in the field is pending until the form saves it (see `createPendingTag`). The form
 * creates it with `useCreatePendingTags`.
 */
const tags = defineModel<Tag[]>({ required: true });

const search = ref<string>('');
/** Whether the list of tags is open. */
const isMenuOpen = ref<boolean>(false);

const attrs = useAttrs();
const { t } = useI18n();

const tagsQuery = useAPIQuery<PaginatedResponse<Tag>>({
  queryKey: [TagQueryKey.TagAutocomplete, type],
  queryFn: async () => {
    return await tagService.list(type, {
      sort: 'name',
      page: { number: 0, size: 0 },
    });
  },
  placeholderData: (previousData) => previousData,
});

/** The saved tags, plus the picked pending ones, so the field can show them. */
const items = computed<Tag[]>(() => [...(tagsQuery.data.value?.data ?? []), ...tags.value.filter(isPendingTag)]);

const searchState = computed<TagSearchState<Tag>>(() =>
  getTagSearchState(
    search.value,
    items.value,
    tags.value.map((tag) => tag.id),
  ),
);

/** What the field shows: the list of tags, or only the one tag. */
const selection = computed<Tag[] | Tag | null>({
  get: () => (multiple ? tags.value : (tags.value[0] ?? null)),
  set: (value) => {
    if (Array.isArray(value)) {
      tags.value = value;
      return;
    }

    tags.value = value ? [value] : [];
  },
});

const noDataText = computed<string>(() => {
  if (searchState.value.exactMatch) return t('tag.alreadyAdded', { name: searchState.value.exactMatch.name });
  if (items.value.length > 0) return t('tag.allAdded');
  return t('tag.noneType');
});

/**
 * Picks a tag: adds it to the list, or puts it in place of the one tag. Then it closes the list.
 * @param tag - The tag, saved or pending.
 * @returns Nothing.
 */
const pickTag = async (tag: Tag): Promise<void> => {
  if (!multiple) {
    tags.value = [tag];
  } else if (!tags.value.some((picked) => picked.id === tag.id)) {
    tags.value = [...tags.value, tag];
  }

  search.value = '';

  // Vuetify opens the list on Enter, so it closes after that
  await nextTick();
  isMenuOpen.value = false;
};

/**
 * Picks the typed name as a new, pending tag.
 * @returns Nothing.
 */
const pickPendingTag = async (): Promise<void> => {
  if (searchState.value.canCreate) {
    await pickTag(createPendingTag(searchState.value.name, tags.value.filter(isPendingTag)));
  }
};

/**
 * Enter picks the tag with exactly the typed name, or a new tag with that name when there is none.
 * @returns Nothing.
 */
const onEnter = async (): Promise<void> => {
  const { exactMatch } = searchState.value;

  if (exactMatch) {
    await pickTag(exactMatch);
    return;
  }

  await pickPendingTag();
};
</script>

<template>
  <v-autocomplete
    v-model="selection"
    v-model:menu="isMenuOpen"
    v-model:search="search"
    :chips="multiple"
    :clearable="!multiple"
    :closable-chips="multiple"
    :hide-selected="multiple"
    :items="items"
    :loading="tagsQuery.isFetching.value"
    :multiple="multiple"
    :prepend-inner-icon="multiple ? 'mdi-tag-multiple-outline' : 'mdi-tag-outline'"
    item-title="name"
    item-value="id"
    clear-on-select
    return-object
    v-bind="attrs"
    @keydown.enter="void onEnter()"
  >
    <!-- Forwarded, so a caller can put a help icon in front of the field. -->
    <template #prepend v-if="$slots.prepend">
      <slot name="prepend" />
    </template>

    <template #chip="{ props: chipProps, item }">
      <v-chip v-bind="chipProps" :prepend-icon="isPendingTag(item) ? 'mdi-plus' : undefined">
        {{ item.name }}
        <v-tooltip activator="parent" location="top" v-if="isPendingTag(item)">
          {{ t('tag.newTooltip') }}
        </v-tooltip>
      </v-chip>
    </template>

    <template #selection="{ item }" v-if="!multiple">
      <span class="d-flex ga-2 align-center text-truncate">
        <v-icon icon="mdi-plus" size="small" v-tooltip:bottom="t('tag.newTooltip')" v-if="isPendingTag(item)" />
        {{ item.name }}
      </span>
    </template>

    <template #no-data>
      <v-list-item
        :title="t('tag.create', { name: searchState.name })"
        base-color="primary"
        prepend-icon="mdi-plus"
        @click="void pickPendingTag()"
        v-if="searchState.canCreate"
      />
      <v-alert class="flex-0-1" type="info" variant="tonal" v-else>{{ noDataText }}</v-alert>
    </template>

    <template #append-item v-if="searchState.canCreate && searchState.hasVisibleMatches">
      <v-list-item
        :title="t('tag.create', { name: searchState.name })"
        base-color="primary"
        prepend-icon="mdi-plus"
        @click="void pickPendingTag()"
      />
    </template>
  </v-autocomplete>
</template>
