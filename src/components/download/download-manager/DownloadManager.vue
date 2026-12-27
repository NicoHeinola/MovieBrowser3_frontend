<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { useDownloadCancel } from '@/composables/download/useDownloadCancel';
import { useDownloadRetry } from '@/composables/download/useDownloadRetry';
import { useDownloadsQuery } from '@/composables/download/useDownloadsQuery';
import { DownloadStatus } from '@/enums/download/DownloadStatus';
import { getApiErrorMessage } from '@/utils/common/api/getApiErrorMessage';
import { isDownloadCompleted } from '@/utils/download/isDownloadCompleted';
import DownloadTable from './DownloadTable.vue';
import { isDownloadRetryable } from './isDownloadRetryable';

const { cancelDownload } = useDownloadCancel();
const { retryDownload } = useDownloadRetry();
const { t } = useI18n();

const downloadsQuery = useDownloadsQuery();

/** What the empty table says: why the list could not be read, or that there are no downloads. */
const emptyText = computed<string>(() => {
  const error = downloadsQuery.error.value;

  if (error) {
    return getApiErrorMessage(error);
  }

  return t('download.none');
});
</script>

<template>
  <v-row justify="center">
    <v-col cols="12">
      <download-table :downloads="downloadsQuery.data.value ?? []" :loading="downloadsQuery.isPending.value">
        <template #actions="{ download }">
          <v-btn
            icon="mdi-refresh"
            size="small"
            variant="text"
            @click="void retryDownload(download.id, t('download.retryStarted'))"
            v-tooltip:bottom="download.status === DownloadStatus.Failed ? t('download.retry') : t('download.recheck')"
            v-if="isDownloadRetryable(download)"
          />
          <v-btn
            color="error"
            icon="mdi-trash-can"
            size="small"
            variant="text"
            @click="void cancelDownload(download)"
            v-tooltip:bottom="isDownloadCompleted(download.status) ? t('download.remove') : t('download.cancel')"
          />
        </template>

        <template #no-data>
          {{ emptyText }}
        </template>
      </download-table>
    </v-col>
  </v-row>
</template>
