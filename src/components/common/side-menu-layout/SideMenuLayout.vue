<script setup lang="ts">
import { SectionLabel } from '@/components/common/section-label';
import StickyPanel from './StickyPanel.vue';

const props = defineProps<{
  /** The menu's title, a gray label above its items. */
  title: string;
}>();

defineSlots<{
  /** The menu's `v-list-item`s. The layout draws the list around them. */
  menu: () => unknown;
  /** The content beside the menu. */
  default: () => unknown;
  /** A help or legend for the content, in the right column. */
  aside?: () => unknown;
}>();
</script>

<template>
  <v-row>
    <!-- The menu stays in view while the content scrolls. Hidden on small screens, where the content needs the room. -->
    <v-col class="d-none d-md-block" cols="12" lg="2" md="3">
      <sticky-panel>
        <div class="d-flex flex-column ga-4">
          <section-label :title="props.title" />
          <v-list class="bg-transparent pa-0" color="primary" density="comfortable" nav>
            <slot name="menu" />
          </v-list>
        </div>
      </sticky-panel>
    </v-col>

    <v-col cols="12" lg="8" md="9">
      <slot />
    </v-col>

    <!-- As wide as the menu, so the content is centered on the page, under the page's tabs and title. -->
    <v-col class="d-none d-lg-block" lg="2">
      <sticky-panel v-if="$slots.aside">
        <slot name="aside" />
      </sticky-panel>
    </v-col>
  </v-row>
</template>
