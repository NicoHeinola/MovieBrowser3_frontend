<script setup lang="ts" generic="T">
import type { SharedMenuState } from './useSharedMenu';

const props = withDefaults(
  defineProps<{
    /** The menu's state from `useSharedMenu`. Its buttons call `menu.toggle($event, item)`. */
    menu: SharedMenuState<T>;
    /** Where the menu sits next to the button, as in `v-menu`. */
    location?: 'bottom end' | 'bottom start' | 'top end' | 'top start';
  }>(),
  { location: 'bottom end' },
);

defineSlots<{
  /** The menu's content, for the item of the button that opened it. */
  default: (scope: { item: T }) => unknown;
}>();
</script>

<template>
  <!--
    The buttons open it through `toggle`, not through a click of its own: Vuetify would toggle it on its last button
    too, so a click would open and close it at once. It is `persistent`, so Vuetify doesn't close it on a click outside
    or Escape either: a click on another row's button counts as outside, and Vuetify's close would come after the move.
    `useSharedMenu` closes it on those instead. Picking an item still closes it through `update:model-value`.
  -->
  <v-menu
    :activator="props.menu.activator.value"
    :location="props.location"
    :model-value="props.menu.isShown.value"
    :open-on-click="false"
    no-click-animation
    persistent
    @click:outside="props.menu.handleClickOutside"
    @keydown="props.menu.handleKeydown"
    @update:model-value="(isShown: boolean) => !isShown && props.menu.close()"
    v-if="props.menu.item.value !== null"
  >
    <slot :item="props.menu.item.value" />
  </v-menu>
</template>
