<script setup lang="ts">
import { useI18n } from 'vue-i18n';

import { useRouteTab } from './useRouteTab';

const { tab, tabs } = useRouteTab();
const { t } = useI18n();
</script>

<template>
  <!-- The page's route lists the tabs in `meta.tabs`, so a page only places this bar. -->
  <v-row class="mb-4" justify="center">
    <v-col cols="auto">
      <v-tabs v-model="tab">
        <v-tab v-for="pageTab in tabs" :prepend-icon="pageTab.icon" :value="pageTab.value" :key="pageTab.value">
          {{ t(pageTab.titleKey) }}
        </v-tab>
      </v-tabs>
    </v-col>
  </v-row>
</template>
