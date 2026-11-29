<script setup lang="ts">
import type { DialogComponentProps } from '@/interfaces/common/dialog/DialogComponentProps';

import { ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { BaseDialog } from '@/components/common/base-dialog';
import { BaseForm } from '@/components/common/base-form';
import { MediaPreviewCard } from '@/components/home-banner/media-preview-card';
import { useCommonSnackbar } from '@/composables/common/snackbar/useCommonSnackbar';
import { useSettingStore } from '@/stores/setting/useSettingStore';

import { getRules } from './defaultVideoUrlRules';

const props = defineProps<DialogComponentProps>();

const url = ref<string>('');
const isValid = ref<boolean>(false);
const isSaving = ref<boolean>(false);

const { showAPIErrorSnackbar, showSuccessSnackbar } = useCommonSnackbar();
const settingStore = useSettingStore();
const { t } = useI18n();

const formId = 'add-default-video-form';

const rules = getRules();

const handleClose = (): void => {
  if (isSaving.value) {
    return;
  }

  props.close();
};

const handleSubmit = async (): Promise<void> => {
  if (!isValid.value || isSaving.value) {
    return;
  }

  isSaving.value = true;

  try {
    await settingStore.addBannerDefaultVideo(url.value);
    showSuccessSnackbar(t('settings.videoAdded'));
    props.close();
  } catch (error: unknown) {
    showAPIErrorSnackbar(error);
  } finally {
    isSaving.value = false;
  }
};
</script>

<template>
  <base-dialog :max-width="600" :model-value="props.modelValue">
    <template #title>
      <p>{{ t('settings.addVideo') }}</p>
    </template>

    <div class="d-flex flex-column ga-4">
      <base-form v-model:is-valid="isValid" @submit="void handleSubmit()" :id="formId">
        <v-row>
          <v-col cols="12">
            <media-preview-card
              :placeholder-text="t('settings.previewUnavailable')"
              :video-src="isValid ? url : null"
              placeholder-icon="mdi-youtube"
            >
              <v-text-field
                v-model="url"
                :disabled="isSaving"
                :label="t('settings.videoUrl')"
                :rules="rules.url"
                class="glass-panel rounded-lg required"
                clearable
              />
            </media-preview-card>
          </v-col>
        </v-row>
      </base-form>
    </div>

    <template #actions>
      <v-btn :disabled="isSaving" color="default" @click="handleClose"> {{ t('common.cancel') }} </v-btn>
      <v-btn
        :disabled="!isValid || isSaving"
        :form="formId"
        :loading="isSaving"
        color="primary"
        type="submit"
        variant="flat"
      >
        {{ t('settings.addVideoButton') }}
      </v-btn>
    </template>
  </base-dialog>
</template>
