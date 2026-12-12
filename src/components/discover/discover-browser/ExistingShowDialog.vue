<script setup lang="ts">
import type { ExistingShowDialogProps } from './existingShowDialogProps';

import { ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { BaseDialog } from '@/components/common/base-dialog';
import { ShowPicker } from '@/components/show/show-picker';
import { ShowQueryKey } from '@/enums/show/showQueryKey';

const props = defineProps<ExistingShowDialogProps>();

const isDialogVisible = defineModel<boolean>({ required: true });

/** The picked show's id, once one is picked. */
const selected = ref<number[]>([]);

const { t } = useI18n();
</script>

<template>
  <base-dialog v-model="isDialogVisible" max-width="600px">
    <template #title>
      {{ t('discover.existingShow.title') }}
    </template>

    <template #default>
      <div class="d-flex flex-column ga-4">
        <span class="text-medium-emphasis text-body-small">
          {{ t('discover.existingShow.hint', { name: props.name }) }}
        </span>

        <show-picker v-model="selected" :query-key="ShowQueryKey.DiscoverTargetShows" />
      </div>
    </template>

    <template #actions>
      <v-spacer />
      <v-btn variant="text" @click="props.close()">{{ t('common.cancel') }}</v-btn>
      <v-btn :disabled="selected.length === 0" color="primary" variant="flat" @click="props.close(selected[0]!)">
        {{ t('download.continue') }}
      </v-btn>
    </template>
  </base-dialog>
</template>
