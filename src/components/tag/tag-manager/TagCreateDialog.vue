<script setup lang="ts">
import type { TagCreateDialogProps } from './tagCreateDialogProps';

import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { BaseDialog } from '@/components/common/base-dialog';
import { BaseForm } from '@/components/common/base-form';
import { useCommonSnackbar } from '@/composables/common/snackbar/useCommonSnackbar';
import { tagService } from '@/services/tag/tagService';
import { getRules } from './tagCreateDialogRules';

const props = defineProps<TagCreateDialogProps>();

const isDialogVisible = defineModel<boolean>({ required: true });

const name = ref<string>('');
const isFormValid = ref<boolean>(false);
const isSaving = ref<boolean>(false);

const { showAPIErrorSnackbar, showSuccessSnackbar } = useCommonSnackbar();
const { t } = useI18n();
const rules = getRules(props.tags);

/**
 * Creates the tag and closes the dialog.
 * @returns Nothing.
 */
const handleSave = async (): Promise<void> => {
  if (!isFormValid.value) {
    return;
  }

  isSaving.value = true;

  try {
    const createdTag = await tagService.create({ type: props.type, name: name.value.trim() });

    showSuccessSnackbar(t('tag.added', { name: createdTag.name }));

    props.close(true);
  } catch (error: unknown) {
    showAPIErrorSnackbar(error);
  } finally {
    isSaving.value = false;
  }
};
</script>

<template>
  <base-dialog v-model="isDialogVisible" max-width="420px">
    <template #title> {{ t('tag.add') }} </template>

    <template #default>
      <base-form v-model:is-valid="isFormValid" @submit="handleSave" id="tag-form">
        <v-text-field
          v-model="name"
          :label="t('tag.colName')"
          :rules="rules.name"
          class="required"
          prepend-inner-icon="mdi-tag-outline"
          autofocus
        />
      </base-form>
    </template>

    <template #actions>
      <v-spacer />
      <v-btn :disabled="isSaving" variant="text" @click="props.close()"> {{ t('common.cancel') }} </v-btn>
      <v-btn
        :disabled="!isFormValid || isSaving"
        :loading="isSaving"
        color="primary"
        form="tag-form"
        type="submit"
        variant="flat"
      >
        {{ t('common.save') }}
      </v-btn>
    </template>
  </base-dialog>
</template>
