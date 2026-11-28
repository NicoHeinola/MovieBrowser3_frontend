<script setup lang="ts">
import { ref } from 'vue';

const props = withDefaults(
  defineProps<{
    /** Where the tooltip sits next to the hovered element, as in `v-tooltip`. */
    location?: 'top' | 'bottom' | 'start' | 'end';
  }>(),
  { location: 'bottom' },
);

defineSlots<{
  /** The content. Elements with a `data-hint` attribute show that text on hover. */
  default: () => unknown;
}>();

/** Whether the tooltip shows. */
const isShown = ref<boolean>(false);

/**
 * The last hinted element the pointer was on. It stays after the pointer leaves, so the tooltip fades out in place.
 */
const target = ref<HTMLElement | null>(null);

/** The last hinted element's text. It stays after the pointer leaves, so the tooltip doesn't fade out empty. */
const text = ref<string>('');

/**
 * Hides the tooltip.
 * @returns Nothing.
 */
const hide = (): void => {
  isShown.value = false;
};

/**
 * Moves the tooltip to the hinted element under the pointer, or hides it when there is none.
 * @param event - The `mouseover` event, which bubbles up from the hovered element.
 * @returns Nothing.
 */
const handleMouseOver = (event: MouseEvent): void => {
  const hoveredElement = event.target instanceof Element ? event.target : null;
  // The pointer can be on a child of the hinted element, such as a button's icon
  const hintedElement = hoveredElement?.closest<HTMLElement>('[data-hint]') ?? null;
  const hint = hintedElement?.dataset.hint;

  if (!hintedElement || !hint) {
    hide();
    return;
  }

  target.value = hintedElement;
  text.value = hint;
  isShown.value = true;
};
</script>

<template>
  <div @mouseleave="hide" @mouseover="handleMouseOver">
    <!--
      One tooltip for all the content, moved to the hovered element. A `v-tooltip` on each element mounts a component
      for each, and a table of them makes the page slow to open.
    -->
    <slot />

    <v-tooltip :location="props.location" :model-value="isShown" :target="target ?? undefined" :text="text" />
  </div>
</template>
