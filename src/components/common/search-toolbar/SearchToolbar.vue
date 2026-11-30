<script setup lang="ts">
import type { SortOption } from '@/interfaces/common/search/SortOption';

import { useI18n } from 'vue-i18n';

import { NARROW_COLUMN } from '@/data/common/layout/narrowColumn';
import SortMenu from './SortMenu.vue';

const { t } = useI18n();

const props = withDefaults(
  defineProps<{
    placeholder?: string;
    /** Shows the filter button with this badge count. Leave it out for a search without filters. */
    activeFilterCount?: number;
    /** Shows the sort menu. Leave it out for a search without sorting. */
    sortOptions?: SortOption[];
  }>(),
  {
    placeholder: undefined,
    activeFilterCount: undefined,
    sortOptions: undefined,
  },
);

const search = defineModel<string>('search', { required: true });
const sort = defineModel<string>('sort', { default: '' });

const emit = defineEmits<{
  'click:filters': [];
  /** Enter was pressed in the search field, for searches that run on demand instead of while typing. */
  submit: [];
}>();

defineSlots<{
  /** Buttons after the sort and filter buttons, such as a link to the searched site. */
  append?: () => unknown;
}>();

/**
 * Submits on Enter, but not on the Enter that confirms text typed with an input method (such as Japanese), which
 * would submit half a word.
 * @param event - The key event.
 * @returns void
 */
const onEnter = (event: KeyboardEvent): void => {
  if (!event.isComposing) {
    emit('submit');
  }
};
</script>

<template>
  <v-row justify="center">
    <v-col v-bind="NARROW_COLUMN" class="d-flex ga-2 align-center">
      <v-text-field
        v-model="search"
        :placeholder="props.placeholder ?? t('common.searchPlaceholder')"
        prepend-inner-icon="mdi-magnify"
        rounded="xl"
        variant="solo-filled"
        autofocus
        clearable
        @keydown.enter="onEnter"
      />
      <sort-menu v-model="sort" :options="props.sortOptions" v-if="props.sortOptions" />
      <v-badge
        :content="props.activeFilterCount"
        :model-value="props.activeFilterCount > 0"
        color="secondary"
        bordered
        v-if="props.activeFilterCount !== undefined"
      >
        <v-btn
          :color="props.activeFilterCount > 0 ? 'secondary' : undefined"
          :variant="props.activeFilterCount > 0 ? 'flat' : 'tonal'"
          icon="mdi-tune-variant"
          size="small"
          @click="emit('click:filters')"
          v-tooltip:bottom="t('common.filters')"
        />
      </v-badge>
      <slot name="append" />
    </v-col>
  </v-row>
</template>
