<script setup lang="ts">
import type { TagCreateDialogProps } from './tagCreateDialogProps';
import type { TagType } from '@/enums/tag/TagType';
import type { Tag } from '@/interfaces/api/models/Tag';
import type { PaginatedResponse } from '@/interfaces/api/responses/PaginatedResponse';

import { useQueryClient } from '@tanstack/vue-query';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { FloatingActionButton } from '@/components/common/floating-action-button';
import { FloatingContainer } from '@/components/common/floating-container';
import { FloatingPagination } from '@/components/common/floating-pagination';
import { SearchToolbar } from '@/components/common/search-toolbar';
import { useDialog } from '@/components/layouts/dialog-provider';
import { useAPIQuery } from '@/composables/api/useAPIQuery';
import { useTagSearch } from '@/composables/tag/useTagSearch';
import { TagQueryKey } from '@/enums/query/tagQueryKey';
import { tagService } from '@/services/tag/tagService';
import { getQueryKeyFilter } from '@/utils/query/getQueryKeyFilter';
import TagCreateDialog from './TagCreateDialog.vue';
import TagTable from './TagTable.vue';
import { TAG_TYPE_RELATED_QUERY_KEYS } from './tagTypeRelatedQueryKeys';

const { type } = defineProps<{
  /** Which tags to list, rename, delete and add. */
  type: TagType;
}>();

const emit = defineEmits<{
  /** The count of a tag was clicked, to list what uses it. */
  'click:count': [tagId: number];
}>();

const dialog = useDialog();
const queryClient = useQueryClient();
const { t } = useI18n();
const { searchInput, searchTerm, sort, page, query, tags, totalPages, isLoading } = useTagSearch(type);

/** Every tag of the type, so a new or renamed tag can't take a name another one has. */
const allTagsQuery = useAPIQuery<PaginatedResponse<Tag>>({
  queryKey: [TagQueryKey.AdminTagNames, type],
  queryFn: async () => {
    return await tagService.list(type, {
      sort: 'name',
      page: { number: 0, size: 0 },
    });
  },
  placeholderData: (previousData) => previousData,
});

/** Whether the shown tags are search results; follows the debounced term, so the empty text matches the rows. */
const isSearching = computed<boolean>(() => searchTerm.value !== '');
const allTags = computed<Tag[]>(() => allTagsQuery.data.value?.data ?? []);

/**
 * Reloads every tag list and the lists that show tag names, such as the websites.
 * @returns Nothing.
 */
const invalidateTagLists = async (): Promise<void> => {
  await queryClient.invalidateQueries(getQueryKeyFilter(TagQueryKey, TAG_TYPE_RELATED_QUERY_KEYS[type]));
};

/**
 * Renames a tag. Everything with it shows the new name.
 * @param tagId - The tag id.
 * @param name - The new name.
 * @returns Nothing.
 */
const renameTag = async (tagId: number, name: string): Promise<void> => {
  await tagService.update(tagId, { name });
  await invalidateTagLists();
};

/**
 * Deletes a tag. What uses it stays, and only loses the tag.
 * @param tagId - The tag id.
 * @returns Nothing.
 */
const removeTag = async (tagId: number): Promise<void> => {
  await tagService.remove(tagId);
  await invalidateTagLists();
};

/**
 * Opens the dialog that adds a tag, and reloads the tag lists when it saves.
 * @returns Nothing.
 */
const openCreateTagDialog = async (): Promise<void> => {
  const refresh = await dialog.showDialog<boolean, Pick<TagCreateDialogProps, 'type' | 'tags'>>({
    component: TagCreateDialog,
    props: { type, tags: allTags.value },
  });

  if (refresh) {
    await queryClient.invalidateQueries(getQueryKeyFilter(TagQueryKey));
  }
};
</script>

<template>
  <search-toolbar v-model:search="searchInput" :placeholder="t('tag.search')" />

  <v-row justify="center">
    <v-col cols="12" lg="8" md="10" xl="6">
      <tag-table
        v-model:sort="sort"
        :all-tags="allTags"
        :is-pending="query.isPending.value"
        :is-searching="isSearching"
        :loading="isLoading"
        :remove="removeTag"
        :rename="renameTag"
        :tags="tags"
        @click:count="emit('click:count', $event)"
      />
    </v-col>
  </v-row>

  <floating-pagination v-model:page="page" :length="totalPages" class="mb-6" />

  <floating-container>
    <floating-action-button icon="mdi-plus" @click="openCreateTagDialog" />
  </floating-container>
</template>
