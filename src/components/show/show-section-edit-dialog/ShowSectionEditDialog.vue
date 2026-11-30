<script setup lang="ts">
import type { ShowSectionEditDialogProps } from './showSectionEditDialogProps';
import type { ShowSectionFormData } from './ShowSectionFormData';

import { onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { BaseDialog } from '@/components/common/base-dialog';
import { BaseForm } from '@/components/common/base-form';
import { TagAutocomplete } from '@/components/tag/tag-autocomplete';
import { useConfirmDialog } from '@/composables/common/dialog/useConfirmDialog';
import { useCommonSnackbar } from '@/composables/common/snackbar/useCommonSnackbar';
import { useCreatePendingTags } from '@/composables/tag/useCreatePendingTags';
import { TagType } from '@/enums/tag/TagType';
import { showSectionService } from '@/services/show/showSectionService';
import { deepClone } from '@/utils/common/clone/deepClone';
import { getChangedObject } from '@/utils/common/object/hasObjectChanged';
import { getRules } from './showSectionEditDialogRules';

const props = defineProps<ShowSectionEditDialogProps>();

const showSection = defineModel<ShowSectionFormData>('showSection', { required: true });
const isDialogVisible = defineModel<boolean>({ required: true });

const originalShowSection = ref<ShowSectionFormData | null>(null);
const isFormValid = ref<boolean>(false);
const isSaving = ref<boolean>(false);

const { confirm } = useConfirmDialog();
const { createPendingTags } = useCreatePendingTags();
const { showAPIErrorSnackbar, showSuccessSnackbar } = useCommonSnackbar();
const { t } = useI18n();
const rules = getRules();

const saveShowSection = async (): Promise<void> => {
  if (!showSection.value.tag) {
    return;
  }

  showSection.value.description ||= null;

  // A category typed in as new is created first, because the section points to it by id
  const tags = [showSection.value.tag];
  await createPendingTags(TagType.Show, [tags]);
  showSection.value.tag = tags[0];

  const request = {
    tag_id: tags[0].id,
    description: showSection.value.description,
    sort_order: showSection.value.sort_order,
  };

  if (showSection.value.id) {
    const hasChanges = getChangedObject(originalShowSection.value, showSection.value) !== undefined;

    if (!hasChanges) {
      return;
    }

    await showSectionService.update(showSection.value.id, request);
    return;
  }

  const createdShowSection = await showSectionService.create(request);
  showSection.value.id = createdShowSection.id;
};

const handleSave = async (): Promise<void> => {
  if (!isFormValid.value) {
    return;
  }

  isSaving.value = true;

  try {
    await saveShowSection();

    showSuccessSnackbar(t('frontpage.saved'));

    props.close(true);
  } catch (error: unknown) {
    showAPIErrorSnackbar(error);
  } finally {
    isSaving.value = false;
  }
};

const deleteShowSection = async (): Promise<void> => {
  const confirmed = await confirm({
    message: t('frontpage.removeConfirm'),
    confirmText: t('common.delete'),
    confirmColor: 'error',
    cancelText: t('common.cancel'),
  });

  if (!confirmed) {
    return;
  }

  isSaving.value = true;

  try {
    await showSectionService.remove(showSection.value.id);
    props.close(true);
  } catch (error: unknown) {
    showAPIErrorSnackbar(error);
  } finally {
    isSaving.value = false;
  }
};

onMounted(() => {
  if (showSection.value?.id) {
    originalShowSection.value = deepClone<ShowSectionFormData>(showSection.value);
  }
});
</script>

<template>
  <base-dialog v-model="isDialogVisible" max-width="600px">
    <template #title>
      {{ showSection?.id ? t('frontpage.edit') : t('frontpage.add') }}
    </template>

    <template #default>
      <base-form v-model:is-valid="isFormValid" @submit="handleSave" id="show-section-form">
        <v-row>
          <v-col cols="12">
            <tag-autocomplete
              v-model="showSection.tag"
              :disabled-ids="props.usedTagIds"
              :label="t('show.category')"
              :rules="rules.tag"
              :type="TagType.Show"
              class="required"
            />
          </v-col>

          <v-col cols="12">
            <v-textarea
              v-model="showSection.description"
              :label="t('frontpage.description')"
              :rules="rules.description"
              rows="2"
            />
          </v-col>
        </v-row>
      </base-form>
    </template>

    <template #actions>
      <v-btn
        :disabled="isSaving"
        color="error"
        prepend-icon="mdi-trash-can"
        variant="text"
        @click="deleteShowSection"
        v-if="showSection?.id"
      >
        {{ t('common.delete') }}
      </v-btn>
      <v-spacer />
      <v-btn :disabled="isSaving" variant="text" @click="props.close()"> {{ t('common.cancel') }} </v-btn>
      <v-btn
        :disabled="!isFormValid || isSaving"
        :loading="isSaving"
        color="primary"
        variant="flat"
        @click="handleSave"
      >
        {{ t('common.save') }}
      </v-btn>
    </template>
  </base-dialog>
</template>
