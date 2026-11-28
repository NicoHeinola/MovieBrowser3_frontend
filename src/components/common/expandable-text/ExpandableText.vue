<script setup lang="ts">
import type { ExpandableTextProps } from './expandableTextProps';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const props = withDefaults(defineProps<ExpandableTextProps>(), {
  maxChars: 200,
});

const isExpanded = defineModel<boolean>({
  default: false,
});

const shouldTruncate = computed<boolean>(() => {
  if (!props.text) return false;
  return props.text.length > props.maxChars;
});

const displayedText = computed<string>(() => {
  if (!props.text) return '';
  if (!shouldTruncate.value || isExpanded.value) return props.text;
  return props.text.slice(0, props.maxChars) + '...';
});

const toggleExpand = () => {
  isExpanded.value = !isExpanded.value;
};
</script>

<template>
  <div>
    <span class="text-pre-wrap text-body-large">{{ displayedText }}</span>
    <div>
      <v-btn class="pa-0" color="link" variant="text" @click="toggleExpand" v-if="shouldTruncate">
        {{ isExpanded ? t('common.showLess') : t('common.showMore') }}
      </v-btn>
    </div>
  </div>
</template>
