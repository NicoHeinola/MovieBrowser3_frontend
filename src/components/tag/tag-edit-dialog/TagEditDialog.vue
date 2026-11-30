<script setup lang="ts">
import type { TagEditDialogProps } from './tagEditDialogProps';
import type { Tag } from '@/interfaces/api/models/Tag';

import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { BaseDialog } from '@/components/common/base-dialog';
import { BaseForm } from '@/components/common/base-form';
import { MdiIconAutocomplete } from '@/components/common/mdi-icon-autocomplete';
import { useCommonSnackbar } from '@/composables/common/snackbar/useCommonSnackbar';
import { deepClone } from '@/utils/common/clone/deepClone';
import { getChangedObject } from '@/utils/common/object/hasObjectChanged';
import { getTagTextKey } from '@/utils/tag/getTagTextKey';
import { getRules } from './tagEditDialogRules';

const props = defineProps<TagEditDialogProps>();

/** The tag being edited. A new tag has id 0, or a negative id when a tag field keeps it as pending. */
const tag = defineModel<Tag>('tag', { required: true });
const originalTag = ref<Tag | null>(null);

const isDialogVisible = defineModel<boolean>({ required: true });

const isFormValid = ref<boolean>(false);
const isSaving = ref<boolean>(false);

const { showAPIErrorSnackbar } = useCommonSnackbar();
const { t } = useI18n();
const rules = getRules(props.type, props.tags, tag.value.id || undefined);

/** A saved tag is edited, a new or pending one is added. */
const title = computed<string>(() => {
  const textKey = tag.value.id > 0 ? 'edit' : 'add';
  return t(getTagTextKey(props.type, textKey));
});

/**
 * Hands the name and icon to the caller and closes the dialog. An unchanged saved tag only closes it.
 * @returns Nothing.
 */
const handleSave = async (): Promise<void> => {
  if (!isFormValid.value) {
    return;
  }

  tag.value.name = tag.value.name.trim();

  if (originalTag.value && getChangedObject(originalTag.value, tag.value) === undefined) {
    props.close();
    return;
  }

  isSaving.value = true;

  try {
    await props.save(tag.value);
    props.close(true);
  } catch (error: unknown) {
    showAPIErrorSnackbar(error);
  } finally {
    isSaving.value = false;
  }
};

onMounted(() => {
  if (tag.value.id > 0) {
    originalTag.value = deepClone<Tag>(tag.value);
  }
});
</script>

<template>
  <base-dialog v-model="isDialogVisible" max-width="420px">
    <template #title> {{ title }} </template>

    <template #default>
      <base-form v-model:is-valid="isFormValid" @submit="handleSave" id="tag-form">
        <v-row>
          <v-col cols="12">
            <v-text-field
              v-model="tag.name"
              :label="t('tag.colName')"
              :rules="rules.name"
              class="required"
              prepend-inner-icon="mdi-tag-outline"
              autofocus
            />
          </v-col>

          <v-col cols="12">
            <mdi-icon-autocomplete v-model="tag.icon" :rules="rules.icon" clearable />
          </v-col>
        </v-row>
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
