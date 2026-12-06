<script setup lang="ts" generic="T">
import { useI18n } from 'vue-i18n';

defineProps<{
  /** Shows the Actions button as busy, such as while torrents are added. */
  loading: boolean;
}>();

defineSlots<{
  /** The menu's `v-list-item`s. The parent wires them up, so the menu knows nothing about what they do. */
  default: () => unknown;
}>();

/** The checked torrents. The chip's ✕ clears them. */
const selected = defineModel<T[]>('selected', { required: true });

const { t } = useI18n();
</script>

<template>
  <!-- Always there, so the table doesn't jump when the first torrent is checked -->
  <div class="d-flex align-center justify-end ga-4">
    <v-chip closable @click:close="selected = []" v-if="selected.length > 0">
      {{ t('torrents.selectedCount', { count: selected.length }, selected.length) }}
    </v-chip>
    <v-menu location="bottom end">
      <template #activator="{ props: menuProps }">
        <v-btn
          v-bind="menuProps"
          :disabled="selected.length === 0"
          :loading="loading"
          append-icon="mdi-chevron-down"
          color="primary"
          variant="tonal"
        >
          {{ t('torrents.actions') }}
        </v-btn>
      </template>

      <v-list>
        <slot />
      </v-list>
    </v-menu>
  </div>
</template>
