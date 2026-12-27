<script setup lang="ts">
import type { TagMergeDialogOpenProps } from './tagMergeDialogProps';
import type { TagEditDialogOpenProps } from '@/components/tag/tag-edit-dialog';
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
import { TagEditDialog } from '@/components/tag/tag-edit-dialog';
import { useAPIQuery } from '@/composables/common/api/useAPIQuery';
import { useDialog } from '@/composables/common/dialog/useDialog';
import { useCommonSnackbar } from '@/composables/common/snackbar/useCommonSnackbar';
import { NARROW_COLUMN } from '@/data/common/layout/narrowColumn';
import { TagQueryKey } from '@/enums/tag/tagQueryKey';
import { tagService } from '@/services/tag/tagService';
import { getQueryKeyFilter } from '@/utils/common/query/getQueryKeyFilter';
import { getTagTextKey } from '@/utils/tag/getTagTextKey';
import TagMergeDialog from './TagMergeDialog.vue';
import TagTable from './TagTable.vue';
import { TAG_TYPE_RELATED_QUERY_KEYS } from './tagTypeRelatedQueryKeys';
import { useTagSearch } from './useTagSearch';

const { type, deleteNote } = defineProps<{
  /** Which tags to list, edit, delete and add. */
  type: TagType;
  /** A sentence the delete confirmation adds, for what else a delete takes away. */
  deleteNote?: string;
}>();

const emit = defineEmits<{
  /** The count of a tag was clicked, to list what uses it. */
  'click:count': [tagId: number];
}>();

const dialog = useDialog();
const queryClient = useQueryClient();
const { showSuccessSnackbar } = useCommonSnackbar();
const { t } = useI18n();
const { searchInput, searchTerm, sort, page, tags, totalPages, isLoading } = useTagSearch(type);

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
 * Opens the merge dialog, to move everything with a tag to another one and delete the tag.
 * @param tag - The tag that goes away.
 * @returns Nothing.
 */
const openMergeDialog = async (tag: Tag): Promise<void> => {
  await dialog.showDialog<boolean, TagMergeDialogOpenProps>({
    component: TagMergeDialog,
    props: {
      type,
      tag,
      merge: async (intoTag: Tag) => {
        await tagService.merge(tag.id, intoTag.id);
        showSuccessSnackbar(t(getTagTextKey(type, 'merged'), { name: tag.name, into: intoTag.name }));
        await invalidateTagLists();
      },
    },
  });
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
 * Saves a tag from the tag dialog: creates a new one, or saves the name and icon of one that exists.
 * @param tag - The tag as the dialog holds it, with id 0 when it is new.
 * @returns Nothing.
 */
const saveTag = async (tag: Tag): Promise<void> => {
  const request = { name: tag.name, icon: tag.icon };

  if (tag.id > 0) {
    await tagService.update(tag.id, request);
    showSuccessSnackbar(t(getTagTextKey(type, 'saved'), { name: tag.name }));
  } else {
    await tagService.create({ type, ...request });
    showSuccessSnackbar(t(getTagTextKey(type, 'added'), { name: tag.name }));
  }

  await invalidateTagLists();
};

/**
 * Opens the tag dialog, to add a tag or to change the name and icon of one.
 * @param tag - The tag to change. Without one, the dialog adds a tag.
 * @returns Nothing.
 */
const openTagDialog = async (tag?: Tag): Promise<void> => {
  await dialog.showDialog<boolean, TagEditDialogOpenProps>({
    component: TagEditDialog,
    props: {
      type,
      tags: allTags.value,
      save: saveTag,
      tag: tag ? { ...tag } : { id: 0, name: '', icon: null },
    },
  });
};
</script>

<template>
  <search-toolbar v-model:search="searchInput" :placeholder="t(getTagTextKey(type, 'search'))" />

  <v-row justify="center">
    <v-col v-bind="NARROW_COLUMN">
      <tag-table
        v-model:sort="sort"
        :all-tags="allTags"
        :delete-note="deleteNote"
        :edit="openTagDialog"
        :is-searching="isSearching"
        :loading="isLoading"
        :merge="openMergeDialog"
        :remove="removeTag"
        :rename="renameTag"
        :tags="tags"
        :type="type"
        @click:count="emit('click:count', $event)"
      />
    </v-col>
  </v-row>

  <floating-pagination v-model:page="page" :length="totalPages" class="mb-6" />

  <floating-container>
    <floating-action-button icon="mdi-plus" @click="openTagDialog()" />
  </floating-container>
</template>
