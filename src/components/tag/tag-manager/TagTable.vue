<script setup lang="ts">
import type { TagType } from '@/enums/tag/TagType';
import type { Tag } from '@/interfaces/api/models/Tag';
import type { DataTableHeader } from 'vuetify';

import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useConfirmDialog } from '@/composables/common/dialog/useConfirmDialog';
import { useCommonSnackbar } from '@/composables/common/snackbar/useCommonSnackbar';
import { useDataTableSort } from '@/composables/common/table/useDataTableSort';
import { getTagTextKey } from '@/utils/tag/getTagTextKey';
import { isTagNameTaken } from '@/utils/tag/isTagNameTaken';

const props = defineProps<{
  /** The tag type, for the words of the texts. */
  type: TagType;
  /** The current page of tags, searched, sorted and paged by the backend; the parent's pagination picks the page. */
  tags: Tag[];
  /** Every tag of the type, whose names a rename can't take. */
  allTags: Tag[];
  /** A sentence the delete confirmation adds, for what else a delete takes away. */
  deleteNote?: string;
  /** Shows the table's loading bar while the first load or another page, sort or search loads. */
  loading: boolean;
  /** Whether a search term is set, for the empty table's text. */
  isSearching: boolean;
  /** Saves a tag's new name, and reloads what shows it. */
  rename: (tagId: number, name: string) => Promise<void>;
  /** Opens the tag dialog, which changes the name and icon of a tag. */
  edit: (tag: Tag) => Promise<void>;
  /** Opens the merge dialog, which moves everything with a tag to another one. */
  merge: (tag: Tag) => Promise<void>;
  /** Deletes a tag, and reloads what shows it. */
  remove: (tagId: number) => Promise<void>;
}>();

/** Backend sort: `name`, or `-name` for descending. */
const sort = defineModel<string>('sort', { required: true });

const emit = defineEmits<{
  /** The count of a tag was clicked, to list what uses it. */
  'click:count': [tagId: number];
}>();

/** Names being edited, by tag id. A tag without an entry shows its saved name. */
const editedNames = ref<Record<number, string>>({});
const busyTagId = ref<number | null>(null);

const { confirm } = useConfirmDialog();
const { showAPIErrorSnackbar, showSuccessSnackbar, showWarningSnackbar } = useCommonSnackbar();
const { t } = useI18n();
const { sortBy } = useDataTableSort(sort, { name: 'name' });

const headers = computed<DataTableHeader[]>(() => [
  { title: t('tag.colIcon'), key: 'icon', sortable: false, width: 72 },
  { title: t('tag.colName'), key: 'name' },
  { title: t('tag.colUses'), key: 'taggables_count', align: 'end', sortable: false, width: 140 },
  { title: '', key: 'actions', align: 'end', sortable: false, width: 112 },
]);

/**
 * Forgets an edited name so the field shows the saved one again.
 * @param tagId - The tag id.
 * @returns void
 */
const resetName = (tagId: number): void => {
  editedNames.value = Object.fromEntries(
    Object.entries(editedNames.value).filter(([editedTagId]) => Number(editedTagId) !== tagId),
  );
};

/**
 * Ends editing on Enter; the blur then saves the name.
 * @param event - The key event.
 * @returns void
 */
const blurField = (event: KeyboardEvent): void => {
  (event.target as HTMLElement | null)?.blur();
};

/**
 * Saves an edited tag name. Blank, unchanged or taken names are reverted without a request.
 * @param tag - The tag row.
 * @returns Nothing.
 */
const saveName = async (tag: Tag): Promise<void> => {
  const name = (editedNames.value[tag.id] ?? '').trim();

  if (!name || name === tag.name || busyTagId.value !== null) {
    resetName(tag.id);
    return;
  }

  if (isTagNameTaken(name, props.allTags, tag.id)) {
    showWarningSnackbar(t(getTagTextKey(props.type, 'nameTaken'), { name }));
    resetName(tag.id);
    return;
  }

  busyTagId.value = tag.id;

  try {
    await props.rename(tag.id, name);
    showSuccessSnackbar(t(getTagTextKey(props.type, 'renamed'), { name }));
  } catch (error: unknown) {
    showAPIErrorSnackbar(error);
  } finally {
    resetName(tag.id);
    busyTagId.value = null;
  }
};

/**
 * Deletes a tag after confirming. What uses it stays; it only loses the tag.
 * @param tag - The tag row.
 * @returns Nothing.
 */
const confirmDelete = async (tag: Tag): Promise<void> => {
  // The message has a form for no uses, one use and more uses
  const count = tag.taggables_count ?? 0;
  const messageKey = getTagTextKey(props.type, 'deleteConfirm');
  const message = t(messageKey, { name: tag.name, count }, count);
  const confirmed = await confirm({
    message: props.deleteNote ? `${message} ${props.deleteNote}` : message,
    confirmText: t('common.delete'),
    confirmColor: 'error',
    cancelText: t('common.cancel'),
  });

  if (!confirmed) {
    return;
  }

  busyTagId.value = tag.id;

  try {
    await props.remove(tag.id);
  } catch (error: unknown) {
    showAPIErrorSnackbar(error);
  } finally {
    resetName(tag.id);
    busyTagId.value = null;
  }
};
</script>

<template>
  <v-data-table-server
    v-model:sort-by="sortBy"
    :headers="headers"
    :items="props.tags"
    :items-length="props.tags.length"
    :items-per-page="-1"
    :loading="props.loading || busyTagId !== null"
    class="tag-table"
    hide-default-footer
    hover
    must-sort
  >
    <template #item.icon="{ item }">
      <v-btn
        :disabled="busyTagId !== null"
        :icon="item.icon ?? 'mdi-shape-plus-outline'"
        :variant="item.icon ? 'text' : 'plain'"
        size="small"
        @click="void props.edit(item)"
        v-tooltip:bottom="t(getTagTextKey(props.type, 'edit'))"
      />
    </template>

    <template #item.name="{ item }">
      <v-text-field
        :aria-label="t(getTagTextKey(props.type, 'nameOf'), { name: item.name })"
        :disabled="busyTagId !== null && busyTagId !== item.id"
        :model-value="editedNames[item.id] ?? item.name"
        prepend-inner-icon="mdi-pencil-outline"
        variant="plain"
        @blur="saveName(item)"
        @keydown.enter="blurField"
        @keydown.esc="resetName(item.id)"
        @update:model-value="editedNames = { ...editedNames, [item.id]: $event }"
      />
    </template>

    <template #item.taggables_count="{ item }">
      <v-btn
        :disabled="!item.taggables_count"
        color="link"
        size="small"
        variant="text"
        @click="emit('click:count', item.id)"
      >
        {{ item.taggables_count ?? 0 }}
      </v-btn>
    </template>

    <template #item.actions="{ item }">
      <v-btn
        :disabled="busyTagId !== null || props.allTags.length < 2"
        icon="mdi-call-merge"
        size="small"
        variant="text"
        @click="void props.merge(item)"
        v-tooltip:bottom="t(getTagTextKey(props.type, 'merge'))"
      />
      <v-btn
        :disabled="busyTagId !== null"
        color="error"
        icon="mdi-trash-can-outline"
        size="small"
        variant="text"
        @click="confirmDelete(item)"
        v-tooltip:bottom="t(getTagTextKey(props.type, 'delete'))"
      />
    </template>

    <template #no-data>
      {{ props.isSearching ? t(getTagTextKey(props.type, 'noneMatch')) : t(getTagTextKey(props.type, 'noneAdd')) }}
    </template>
  </v-data-table-server>
</template>
