<script setup lang="ts">
import { useI18n } from 'vue-i18n';

const props = withDefaults(
  defineProps<{
    length?: number;
    /** Whether pages past `length` may exist, shown as a "?" after the last one. */
    hasMore?: boolean;
  }>(),
  {
    length: 1,
    hasMore: false,
  },
);

const page = defineModel<number>('page', {
  default: 1,
});

const { t } = useI18n();
</script>

<template>
  <div class="position-fixed bottom-0 w-100" style="z-index: 100">
    <v-slide-y-reverse-transition>
      <v-row justify="center" no-gutters v-if="props.length > 1">
        <v-col cols="12" lg="5" md="4" xl="3">
          <v-sheet class="glass-panel" elevation="2" rounded="xl" border>
            <v-pagination v-model="page" :length="props.length" density="comfortable" variant="text">
              <!-- v-pagination has no slot after the last number, so the "?" shares the next arrow's. -->
              <template #next="nextProps" v-if="props.hasMore">
                <div class="d-flex align-center">
                  <span class="px-2 text-medium-emphasis">
                    ?
                    <v-tooltip :text="t('common.morePagesMayFollow')" activator="parent" location="top" />
                  </span>
                  <v-btn v-bind="nextProps" density="comfortable" variant="text" />
                </div>
              </template>
            </v-pagination>
          </v-sheet>
        </v-col>
      </v-row>
    </v-slide-y-reverse-transition>
  </div>
</template>
