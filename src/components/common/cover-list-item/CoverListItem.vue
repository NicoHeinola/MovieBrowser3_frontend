<script setup lang="ts">
import { CoverImage } from '@/components/common/cover-image';

/** A list row led by a cover (a show's, an anime's), or an icon of the same size. Other `v-list-item` props and
 * listeners, such as `@click` or `value`, fall through to the row. */
const props = defineProps<{
  title: string;
  subtitle?: string;
  /** The cover; without one the icon shows in its place, so titles still line up. */
  imageUrl?: string | null;
  /** Shown instead of a cover, such as a "new show" row's. */
  icon?: string;
}>();

defineSlots<{
  /** Buttons at the end of the row. */
  append?: () => unknown;
}>();
</script>

<template>
  <v-list-item :prepend-gap="16" :subtitle="props.subtitle" :title="props.title">
    <template #prepend>
      <cover-image :icon="props.icon" :image-url="props.imageUrl" />
    </template>

    <template #append v-if="$slots.append">
      <slot name="append" />
    </template>
  </v-list-item>
</template>
