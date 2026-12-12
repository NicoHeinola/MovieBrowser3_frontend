<script setup lang="ts">
import { useI18n } from 'vue-i18n';

import { useCommonSnackbar } from '@/composables/common/snackbar/useCommonSnackbar';
import { UpdateCheckResult } from './UpdateCheckResult';
import { useUpdateNotice } from './useUpdateNotice';

const { checkForUpdates, isChecking } = useUpdateNotice();
const { showAPIErrorSnackbar, showSuccessSnackbar, showWarningSnackbar } = useCommonSnackbar();
const { t } = useI18n();

/**
 * Checks for updates and tells the admin how it ended.
 * @returns Nothing.
 */
const checkAndShowResult = async (): Promise<void> => {
  try {
    const result = await checkForUpdates();

    if (result === UpdateCheckResult.Failed) {
      void showWarningSnackbar(t('update.checkFailed'));
    } else if (result === UpdateCheckResult.Available) {
      void showSuccessSnackbar(t('update.available'));
    } else {
      void showSuccessSnackbar(t('update.upToDate'));
    }
  } catch (error) {
    showAPIErrorSnackbar(error);
  }
};
</script>

<template>
  <v-btn :loading="isChecking" prepend-icon="mdi-refresh" variant="tonal" @click="checkAndShowResult">
    {{ t('update.check') }}
  </v-btn>
</template>
