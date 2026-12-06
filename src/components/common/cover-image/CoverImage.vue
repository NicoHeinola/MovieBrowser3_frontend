<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    /** The cover, such as a show's card image. Without one, the icon shows in its place at the same size. */
    imageUrl?: string | null;
    /** Shown instead of a missing cover. */
    icon?: string;
    /** The cover's size: `small` in dense lists, `default` in list rows, `large` beside a heading. */
    size?: 'small' | 'default' | 'large';
  }>(),
  { imageUrl: null, icon: 'mdi-image-outline', size: 'default' },
);

/** The width and height of each size. All keep the poster shape of a show's card image. */
const COVER_SIZES = {
  small: { width: 30, height: 44 },
  default: { width: 36, height: 52 },
  large: { width: 48, height: 68 },
} as const;

/** The width and height of the chosen size. */
const dimensions = computed<{ width: number; height: number }>(() => COVER_SIZES[props.size]);
</script>

<template>
  <v-img
    :height="dimensions.height"
    :src="props.imageUrl"
    :width="dimensions.width"
    class="flex-0-0"
    rounded="sm"
    cover
    v-if="props.imageUrl"
  />
  <v-sheet
    :height="dimensions.height"
    :width="dimensions.width"
    class="d-flex flex-0-0 align-center justify-center"
    color="surface-variant"
    rounded="sm"
    v-else
  >
    <v-icon :icon="props.icon" size="small" />
  </v-sheet>
</template>
