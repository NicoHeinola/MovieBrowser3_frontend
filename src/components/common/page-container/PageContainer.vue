<script setup lang="ts">
import { PAGE_CONTAINER_PADDING } from '@/data/common/layout/pageContainerPadding';

const props = defineProps<{
  class?: string;
}>();
</script>

<template>
  <v-container :class="[`pa-${PAGE_CONTAINER_PADDING.step}`, 'position-relative', props.class]" fluid>
    <slot />
  </v-container>
</template>
