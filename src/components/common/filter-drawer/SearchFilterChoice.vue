<script setup lang="ts">
import type { SearchFilterType } from '@/enums/common/search/SearchFilterType';
import type { SearchFilterDefinition } from '@/interfaces/common/search/SearchFilterDefinition';

import { watch } from 'vue';

const props = defineProps<{
  definition: Extract<SearchFilterDefinition, { type: SearchFilterType.Choice }>;
}>();

/** The picked option's value. */
const value = defineModel<string>({ required: true });

const { options } = props.definition.useOptions();

// A value no option offers (from an old URL or a removed option) would filter with no chip picked, so it falls back
// to the empty value, as chips drop values without a chip. The empty value may have no chip of its own
watch(
  options,
  (currentOptions) => {
    const isKnown = currentOptions.some((option) => option.value === value.value);
    if (currentOptions.length > 0 && !isKnown && value.value !== props.definition.emptyValue) {
      value.value = props.definition.emptyValue;
    }
  },
  { immediate: true },
);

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
