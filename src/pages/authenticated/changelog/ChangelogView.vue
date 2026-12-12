<script setup lang="ts">
import { useI18n } from 'vue-i18n';

import { ChangelogTimeline } from '@/components/changelog/changelog-timeline';
import { PageBackground } from '@/components/common/page-background';
import { PageContainer } from '@/components/common/page-container';
import { TitledSection } from '@/components/common/titled-section';
import { CheckUpdatesButton } from '@/components/version/update-notice';
import { changelogEntries } from '@/data/changelog/changelogEntries';
import { useAuthStore } from '@/stores/auth/useAuthStore';
import { getVisibleChangelogEntries } from './getVisibleChangelogEntries';

/** Released updates, plus the next version once it has lines. */
const visibleEntries = getVisibleChangelogEntries(changelogEntries);

const authStore = useAuthStore();
const { t } = useI18n();
</script>

<template>
  <page-background />

  <page-container>
    <v-row>
      <v-col cols="12" lg="8" xl="6">
        <titled-section :title="t('changelog.title')" icon="mdi-update" icon-color="primary">
          <template #append>
            <check-updates-button v-if="authStore.isAdmin" />
          </template>

          <changelog-timeline :entries="visibleEntries" />
        </titled-section>
      </v-col>
    </v-row>
  </page-container>
</template>
