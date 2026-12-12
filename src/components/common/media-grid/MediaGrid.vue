<script setup lang="ts" generic="TItem">
import { MEDIA_GRID_GAP } from '@/utils/common/media-grid/mediaGridGap';

const props = defineProps<{
  items: TItem[];
  /**
   * The key that tells one item from another in the list.
   * @param item - One item.
   */
  itemKey: (item: TItem) => string | number;
}>();

defineSlots<{
  /** One item's card. */
  default: (props: { item: TItem }) => unknown;
}>();
</script>

<template>
  <!-- Cards of the same size in rows, as many to a row as fit. -->
  <v-row :gap="MEDIA_GRID_GAP" class="w-100">
    <v-col v-for="item in props.items" cols="auto" :key="props.itemKey(item)">
      <slot :item="item" />
    </v-col>
  </v-row>
</template>
