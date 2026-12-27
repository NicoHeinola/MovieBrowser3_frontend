<script setup lang="ts">
import type { SearchFilterType } from '@/enums/common/search/SearchFilterType';
import type { SearchFilterDefinition } from '@/interfaces/common/search/SearchFilterDefinition';

import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useDropUnknownChoice } from './useDropUnknownChoice';

const props = defineProps<{
  definition: Extract<SearchFilterDefinition, { type: SearchFilterType.Choice }>;
}>();

/** The picked option's value. */
const value = defineModel<string>({ required: true });

/** What the field shows: the picked value, or null while the field is empty. */
const fieldValue = ref<string | null>(null);

const { options } = props.definition.useOptions();
const { t } = useI18n();

/**
 * Picks what the field shows, or the empty value for an empty field.
 * @returns void
 */
const applyField = (): void => {
  value.value = fieldValue.value ?? props.definition.emptyValue;
};

/**
 * Picks a clicked option. Erasing the text to search for another option empties the field too, so an empty field only
 * counts once the user clicks the clear button or leaves the field. Otherwise it would search without the filter first.
 * @param picked - The clicked option's value, or null when the field became empty.
 * @returns void
 */
const updateField = (picked: string | null): void => {
  fieldValue.value = picked;

  if (picked !== null) {
    applyField();
  }
};

useDropUnknownChoice(value, options, props.definition.emptyValue);

// The filter changes from outside as well: clearing the filters or a URL change must update the field
watch(
  value,
  (current) => {
    fieldValue.value = current === props.definition.emptyValue ? null : current;
  },
  { immediate: true },
);
</script>

<template>
  <v-col cols="12">
    <v-autocomplete
      :items="options"
      :model-value="fieldValue"
      :placeholder="props.definition.list && t(props.definition.list.placeholder)"
      item-title="text"
      clearable
      @blur="applyField"
      @click:clear="applyField"
      @update:model-value="updateField"
    >
      <template #no-data>
        <v-alert :text="t('filter.noMatch')" class="flex-0-1 mx-2" type="info" />
      </template>
    </v-autocomplete>
  </v-col>
</template>
