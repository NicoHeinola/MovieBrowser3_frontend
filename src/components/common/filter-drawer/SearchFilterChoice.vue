<script setup lang="ts">
import type { SearchFilterType } from '@/enums/common/search/SearchFilterType';
import type { SearchFilterDefinition } from '@/interfaces/common/search/SearchFilterDefinition';

import { useDropUnknownChoice } from './useDropUnknownChoice';

const props = defineProps<{
  definition: Extract<SearchFilterDefinition, { type: SearchFilterType.Choice }>;
}>();

/** The picked option's value. */
const value = defineModel<string>({ required: true });

const { options } = props.definition.useOptions();

useDropUnknownChoice(value, options, props.definition.emptyValue);

/**
 * Picks an option, or unpicks it when it is already picked, which goes back to the empty value.
 * @param optionValue - The clicked option's value.
 */
const toggle = (optionValue: string): void => {
  value.value = value.value === optionValue ? props.definition.emptyValue : optionValue;
};
</script>

<template>
  <!-- Looks like an included filter chip, but picking one unpicks the others, and clicking it again unpicks it. -->
  <v-col class="d-flex flex-wrap ga-2" cols="12">
    <v-chip
      v-for="option in options"
      :append-icon="value === option.value ? 'mdi-check' : undefined"
      :color="value === option.value ? 'secondary' : undefined"
      :prepend-icon="option.icon"
      :text="option.text"
      variant="tonal"
      @click="toggle(option.value)"
      :key="option.value"
    />
  </v-col>
</template>
