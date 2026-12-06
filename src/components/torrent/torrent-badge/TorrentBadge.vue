<script setup lang="ts">
const props = defineProps<{
  text: string;
  /** Theme color of the badge background. */
  color: string;
}>();
</script>

<template>
  <!-- A plain span, not a chip: a page of torrents shows hundreds of these. -->
  <span :class="`bg-${props.color}`" class="rounded-sm px-2 text-label-small font-weight-bold text-no-wrap">
    {{ props.text }}
  </span>
</template>
