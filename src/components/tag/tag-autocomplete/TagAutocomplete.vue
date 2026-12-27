<script setup lang="ts" generic="TModel extends Tag[] | Tag | null">
import type { TagSearchState } from './getTagSearchState';
import type { TagEditDialogOpenProps } from '@/components/tag/tag-edit-dialog';
import type { TagType } from '@/enums/tag/TagType';
import type { Tag } from '@/interfaces/api/models/Tag';
import type { PaginatedResponse } from '@/interfaces/api/responses/PaginatedResponse';

import { computed, nextTick, ref, useAttrs } from 'vue';
import { useI18n } from 'vue-i18n';
import { TagEditDialog } from '@/components/tag/tag-edit-dialog';
import { useAPIQuery } from '@/composables/common/api/useAPIQuery';
import { useDialog } from '@/composables/common/dialog/useDialog';
import { TagQueryKey } from '@/enums/tag/tagQueryKey';
import { tagService } from '@/services/tag/tagService';
import { createPendingTag } from '@/utils/tag/createPendingTag';
import { getTagTextKey } from '@/utils/tag/getTagTextKey';
import { isPendingTag } from '@/utils/tag/isPendingTag';
import { getTagSearchState } from './getTagSearchState';

defineOptions({
  inheritAttrs: false,
});

const {
  type,
  multiple = false,
  disabledIds = [],
  excludedIds = [],
  isCreatable = true,
} = defineProps<{
  /** Which tags to list and create. */
  type: TagType;
  /** Whether more than one tag can be picked, as chips. Needs a list as the model. */
  multiple?: boolean;
  /** Tags shown but not pickable, such as categories that already have a Home section. */
  disabledIds?: number[];
  /** Tags left out of the list, such as the tag that a merge takes away. */
  excludedIds?: number[];
  /** Whether the field can create tags: from the add item under the list, or a typed new name. */
  isCreatable?: boolean;
}>();

/**
 * The picked tags: a list, or one tag (or null) for a field that holds one. A list without `multiple` holds at most one
 * tag. A new tag typed in the field is pending until the form saves it (see `createPendingTag`). The form creates it
 * with `useCreatePendingTags`.
 */
const model = defineModel<TModel>({ required: true });

const search = ref<string>('');
/** Whether the list of tags is open. */
const isMenuOpen = ref<boolean>(false);

const attrs = useAttrs();
const dialog = useDialog();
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

/** The picked tags as a list, whatever the shape of the model. */
const tags = computed<Tag[]>(() => {
  if (Array.isArray(model.value)) {
    return model.value;
  }

  return model.value ? [model.value] : [];
});

/**
 * Writes the picked tags to the model in its own shape: the list, or its first tag.
 * @param pickedTags - The picked tags.
 * @returns Nothing.
 */
const setTags = (pickedTags: Tag[]): void => {
  if (Array.isArray(model.value)) {
    model.value = pickedTags as TModel;
    return;
  }

  model.value = (pickedTags[0] ?? null) as TModel;
};

/** The saved tags, plus the picked pending ones, so the field can show them. */
const items = computed<Tag[]>(() =>
  [...(tagsQuery.data.value?.data ?? []), ...tags.value.filter(isPendingTag)].filter(
    (tag) => !excludedIds.includes(tag.id),
  ),
);

const searchState = computed<TagSearchState<Tag>>(() => getTagSearchState(search.value, items.value));

/** Whether the typed name can become a new tag. */
const canCreate = computed<boolean>(() => isCreatable && searchState.value.canCreate);

/** The text of the add item: it names the typed tag when that name can become a new one. */
const addItemTitle = computed<string>(() => {
  if (canCreate.value) return t(getTagTextKey(type, 'create'), { name: searchState.value.name });
  return t(getTagTextKey(type, 'add'));
});

/** What the field shows: the list of tags, or only the one tag. */
const selection = computed<Tag[] | Tag | null>({
  get: () => (multiple ? tags.value : (tags.value[0] ?? null)),
  set: (value) => {
    if (Array.isArray(value)) {
      setTags(value);
      return;
    }

    setTags(value ? [value] : []);
  },
});

const noDataText = computed<string>(() => {
  if (!isCreatable) return t(getTagTextKey(type, 'noneMatch'));
  if (searchState.value.exactMatch) return t('tag.alreadyAdded', { name: searchState.value.exactMatch.name });
  if (items.value.length > 0) return t(getTagTextKey(type, 'allAdded'));
  return t(getTagTextKey(type, 'noneType'));
});

/**
 * Picks a tag: adds it to the list, or puts it in place of the one tag. Then it closes the list.
 * @param tag - The tag, saved or pending.
 * @returns Nothing.
 */
const pickTag = async (tag: Tag): Promise<void> => {
  if (!multiple) {
    setTags([tag]);
  } else if (!tags.value.some((picked) => picked.id === tag.id)) {
    setTags([...tags.value, tag]);
  }

  search.value = '';

  // Vuetify opens the list on Enter, so it closes after that
  await nextTick();
  isMenuOpen.value = false;
};

/**
 * Opens the tag dialog for a new tag, so it gets its icon too. Its save picks the tag as pending.
 * The dialog starts with the typed name when that name can become a new tag, and empty otherwise.
 * @returns Nothing.
 */
const pickPendingTag = async (): Promise<void> => {
  const name = canCreate.value ? searchState.value.name : '';
  const pendingTag = createPendingTag(name, tags.value.filter(isPendingTag));
  isMenuOpen.value = false;

  await dialog.showDialog<boolean, TagEditDialogOpenProps>({
    component: TagEditDialog,
    props: {
      type,
      tags: items.value,
      tag: pendingTag,
      save: async (tag: Tag) => {
        await pickTag(tag);
      },
    },
  });
};

/**
 * Gives a list item its icon, and turns off the tags that `disabledIds` names.
 * @param tag - The tag of the item.
 * @returns The item's props.
 */
const getItemProps = (tag: Tag): { prependIcon?: string; disabled: boolean } => ({
  prependIcon: tag.icon ?? undefined,
  disabled: disabledIds.includes(tag.id),
});

/**
 * Enter picks the tag with exactly the typed name, or a new tag with that name when there is none.
 * @returns Nothing.
 */
const onEnter = async (): Promise<void> => {
  const { exactMatch } = searchState.value;

  // The list turns off a tag in `disabledIds`, but Enter would still pick it
  if (exactMatch && disabledIds.includes(exactMatch.id)) {
    return;
  }

  if (exactMatch) {
    await pickTag(exactMatch);
    return;
  }

  if (canCreate.value) {
    await pickPendingTag();
  }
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
    :item-props="getItemProps"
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
      <v-chip v-bind="chipProps" :prepend-icon="isPendingTag(item) ? 'mdi-plus' : (item.icon ?? undefined)">
        {{ item.name }}
        <v-tooltip activator="parent" location="top" v-if="isPendingTag(item)">
          {{ t(getTagTextKey(type, 'newTooltip')) }}
        </v-tooltip>
      </v-chip>
    </template>

    <template #selection="{ item }" v-if="!multiple">
      <span class="d-flex ga-2 align-center text-truncate">
        <v-icon
          icon="mdi-plus"
          size="small"
          v-tooltip:bottom="t(getTagTextKey(type, 'newTooltip'))"
          v-if="isPendingTag(item)"
        />
        <v-icon :icon="item.icon" size="small" v-else-if="item.icon" />
        {{ item.name }}
      </span>
    </template>

    <template #no-data>
      <v-alert class="flex-0-1" type="info" v-if="!canCreate">{{ noDataText }}</v-alert>
    </template>

    <!-- Under the list, not at its end, so a long list shows it as soon as it opens. -->
    <template #menu-footer v-if="isCreatable">
      <v-divider />
      <!-- A mousedown keeps the focus in the input, as it does in the list. -->
      <v-list-item
        :title="addItemTitle"
        base-color="primary"
        class="my-2"
        prepend-icon="mdi-plus"
        @click="void pickPendingTag()"
        @mousedown.prevent
      />
    </template>
  </v-autocomplete>
</template>
