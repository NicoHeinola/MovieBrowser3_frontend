<script setup lang="ts">
import { useI18n } from 'vue-i18n';

import { useRouteTab } from './useRouteTab';

const props = defineProps<{
  /** Counts to show on some tabs, keyed by the tab's value, such as the active downloads. */
  badges?: Partial<Record<string, number>>;
  /** Drops the URL query on a switch, for tabs whose searches share no params. By default a search survives a switch. */
  clearsQuery?: boolean;
}>();

const { tab, tabs } = useRouteTab({ clearsQuery: props.clearsQuery });
const { t } = useI18n();
</script>

<template>
  <!-- The page's route lists the tabs in `meta.tabs`, so a page only places this bar. -->
  <v-row class="mb-4" justify="center">
    <v-col cols="auto">
      <v-tabs v-model="tab">
        <v-tab v-for="pageTab in tabs" :prepend-icon="pageTab.icon" :value="pageTab.value" :key="pageTab.value">
          {{ t(pageTab.titleKey) }}

          <template #append v-if="props.badges?.[pageTab.value]">
            <v-badge :content="props.badges[pageTab.value]" color="primary" inline />
          </template>
        </v-tab>
      </v-tabs>
    </v-col>
  </v-row>
</template>
