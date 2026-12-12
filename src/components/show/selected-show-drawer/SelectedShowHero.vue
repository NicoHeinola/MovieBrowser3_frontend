<script setup lang="ts">
import type { Show } from '@/interfaces/api/models/Show';
import { MediaHero } from '@/components/video/media-hero';
import { TAG_FALLBACK_ICON } from '@/data/tag/tagFallbackIcon';
import { getPrimaryTitle } from '@/utils/show/getPrimaryTitle';

const props = defineProps<{
  isShown: boolean;
  show: Show | null;
}>();

const emit = defineEmits<{
  close: [];
}>();

defineSlots<{
  /** Buttons next to the close button, such as "pick another"; the page wires them to its own actions. */
  actions?: () => unknown;
}>();

/**
 * Mute applied by the app, such as when playback starts or while the browser blocks sound. It is dropped on the next
 * show or open.
 */
const isAutoMuted = defineModel<boolean>('autoMuted', { default: false });
</script>

<template>
  <media-hero
    v-model:auto-muted="isAutoMuted"
    :description="props.show?.description ?? null"
    :image-url="props.show?.card_image_url || props.show?.banner_url || null"
    :is-shown="props.isShown"
    :media-key="props.show?.id ?? null"
    :title="getPrimaryTitle(props.show)"
    :trailer-url="props.show?.preview_url ?? null"
    @close="emit('close')"
  >
    <template #badges>
      <v-tooltip v-for="tag in props.show?.tags" :key="tag.id">
        <template #activator="{ props: tooltipProps }">
          <v-icon :icon="tag.icon ?? TAG_FALLBACK_ICON" color="primary" v-bind="tooltipProps" />
        </template>
        <span>{{ tag.name }}</span>
      </v-tooltip>
    </template>

    <template #actions v-if="$slots.actions">
      <slot name="actions" />
    </template>
  </media-hero>
</template>
