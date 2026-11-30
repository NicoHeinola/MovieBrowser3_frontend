<script setup lang="ts">
import { BackupManager } from '@/components/backup/backup-manager';
import { PageBackground } from '@/components/common/page-background';
import { PageContainer } from '@/components/common/page-container';
import { PageTabs, useRouteTab } from '@/components/common/page-tabs';
import { DownloadClientSettings } from '@/components/download/download-client-settings';
import { UserBrowser } from '@/components/user/user-browser';
import { VideoFileCheck } from '@/components/video-file/video-file-check';
import { VideoSettings } from '@/components/video-file/video-settings';
import { useFreshSettings } from '@/composables/setting/useFreshSettings';
import { NARROW_COLUMN } from '@/data/common/layout/narrowColumn';

const { tab } = useRouteTab<'videos' | 'download-client' | 'backups' | 'users'>();

useFreshSettings();
</script>

<template>
  <page-background />

  <page-container class="mb-12">
    <page-tabs />

    <!--
      Every tab stays mounted, so unsaved fields survive a switch and a run that ends in another tab is reported. The
      gap also sets the space above a row, so it is the same on each, or the content would jump between tabs.
    -->
    <v-row gap="48" v-show="tab === 'videos'">
      <v-col cols="12" lg="6">
        <video-settings />
      </v-col>
      <v-col cols="12" lg="6">
        <video-file-check />
      </v-col>
    </v-row>

    <v-row gap="48" justify="center" v-show="tab === 'download-client'">
      <v-col v-bind="NARROW_COLUMN">
        <download-client-settings />
      </v-col>
    </v-row>

    <v-row gap="48" justify="center" v-show="tab === 'backups'">
      <v-col v-bind="NARROW_COLUMN">
        <backup-manager />
      </v-col>
    </v-row>

    <!-- The user search keeps its state in the URL query, the only search on this page. -->
    <v-row gap="48" v-show="tab === 'users'">
      <v-col cols="12">
        <user-browser />
      </v-col>
    </v-row>
  </page-container>
</template>
