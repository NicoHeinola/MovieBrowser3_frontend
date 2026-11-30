<script setup lang="ts">
import { SIDE_MENU_STICKY_TOP } from '@/data/common/layout/sideMenuStickyTop';

defineSlots<{
  /** The panel's content. */
  default: () => unknown;
}>();
</script>

<template>
  <!--
    Stays in view while the page scrolls, below the navigation bar. A panel taller than the window scrolls on its own,
    with a 24px gap at the bottom.
  -->
  <div
    :style="{ top: `${SIDE_MENU_STICKY_TOP}px`, maxHeight: `calc(100vh - ${SIDE_MENU_STICKY_TOP + 24}px)` }"
    class="position-sticky overflow-y-auto"
  >
    <slot />
  </div>
</template>
