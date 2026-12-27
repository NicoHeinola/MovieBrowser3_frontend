<script setup lang="ts">
import type { TagMergeDialogProps } from './tagMergeDialogProps';
import type { Tag } from '@/interfaces/api/models/Tag';

import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { BaseDialog } from '@/components/common/base-dialog';
import { BaseForm } from '@/components/common/base-form';
import { TagAutocomplete } from '@/components/tag/tag-autocomplete';
import { useCommonSnackbar } from '@/composables/common/snackbar/useCommonSnackbar';
import { getTagTextKey } from '@/utils/tag/getTagTextKey';

const props = defineProps<TagMergeDialogProps>();

const isDialogVisible = defineModel<boolean>({ required: true });

/** The picked tag, which takes the merged tag's place. */
const intoTag = ref<Tag | null>(null);
/** Whether the merge request is running. */
const isMerging = ref<boolean>(false);

const { showAPIErrorSnackbar } = useCommonSnackbar();
const { t } = useI18n();

/**
 * Merges the tag into the picked one and closes the dialog.
 * @returns Nothing.
 */
const handleMerge = async (): Promise<void> => {
  if (!intoTag.value || isMerging.value) {
    return;
  }

  isMerging.value = true;

  try {
    await props.merge(intoTag.value);
    props.close(true);
  } catch (error: unknown) {
    showAPIErrorSnackbar(error);
  } finally {
    isMerging.value = false;
  }
};
</script>

<template>
  <base-dialog v-model="isDialogVisible" max-width="600px">
    <template #title> {{ t(getTagTextKey(props.type, 'merge')) }} </template>

    <template #default>
      <base-form @submit="handleMerge" id="tag-merge-form">
        <v-row>
          <v-col cols="12">{{ t(getTagTextKey(props.type, 'mergeHint'), { name: props.tag.name }) }}</v-col>

          <v-col cols="12">
            <tag-autocomplete
              v-model="intoTag"
              :excluded-ids="[props.tag.id]"
              :is-creatable="false"
              :label="t(getTagTextKey(props.type, 'mergeInto'))"
              :type="props.type"
              class="required"
              autofocus
            />
          </v-col>
        </v-row>
      </base-form>
    </template>

    <template #actions>
      <v-spacer />
      <v-btn :disabled="isMerging" variant="text" @click="props.close()"> {{ t('common.cancel') }} </v-btn>
      <v-btn
        :disabled="!intoTag || isMerging"
        :loading="isMerging"
        color="primary"
        form="tag-merge-form"
        type="submit"
        variant="flat"
      >
        {{ t('tag.mergeConfirm') }}
      </v-btn>
    </template>
  </base-dialog>
</template>
