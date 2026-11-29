<script setup lang="ts">
import type { EpisodeFormData } from './EpisodeFormData';
import type { ShowEntriesFormData } from './ShowEntriesFormData';
import type { ShowEntryFormData } from './ShowEntryFormData';
import { computed, ref, useTemplateRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { SortableItem } from '@/components/common/sortable-item';
import { useConfirmDialog } from '@/composables/common/dialog/useConfirmDialog';
import { useSortableItems } from '@/composables/common/sortable/useSortableItems';
import { ShowEntryType } from '@/enums/show/ShowEntryType';
import { getUnsavedRowKey } from '@/utils/common/sortable/getUnsavedRowKey';
import { renumberItems } from '@/utils/common/sortable/renumberItems';
import { getPrimaryTitle } from '@/utils/show/getPrimaryTitle';
import FormItemList from '../FormItemList.vue';
import ShowEntryExpansionPanel from './ShowEntryExpansionPanel.vue';

const show = defineModel<ShowEntriesFormData>('show', { required: true });

const zoneRef = useTemplateRef<HTMLElement>('zone');
/**
 * Keys of the open entries. Keys, not the entries: saving reloads the show into new objects, and saved entries must
 * stay open across that.
 */
const expandedEntryKeys = ref<string[]>([]);

const { confirm } = useConfirmDialog();
const { t } = useI18n();

/** The show's primary title, or empty before it has one. */
const showTitle = computed<string>(() => getPrimaryTitle(show.value, '').trim());

/**
 * Keep persisted `sort_order` aligned with current visual list order.
 *
 * @returns Nothing.
 */
const syncEntrySortOrder = (): void => {
  renumberItems(show.value.entries ?? [], 'sort_order');
};

/**
 * Key of an entry in the list, for both Vue and the drag library.
 *
 * @param entry The entry.
 * @returns Its key.
 */
const getEntryRenderKey = (entry: ShowEntryFormData): string => {
  return entry.id == null ? getUnsavedRowKey(entry) : `entry-${entry.id}`;
};

/**
 * Opens or closes an entry's panel.
 *
 * @param entry The entry.
 * @param isExpanded Whether it should be open.
 * @returns Nothing.
 */
const setEntryExpanded = (entry: ShowEntryFormData, isExpanded: boolean): void => {
  const key = getEntryRenderKey(entry);

  expandedEntryKeys.value = isExpanded
    ? [...new Set([...expandedEntryKeys.value, key])]
    : expandedEntryKeys.value.filter((expandedKey) => expandedKey !== key);
};

const removeEntry = async (index: number): Promise<void> => {
  if ((show.value.entries?.length ?? 0) <= 1) {
    return;
  }

  const entryName = show.value.entries?.[index]?.name;
  const isConfirmed = await confirm({
    message: t('show.removeEntryConfirm', { name: entryName }),
    confirmColor: 'error',
    confirmText: t('common.remove'),
  });

  if (!isConfirmed) {
    return;
  }

  const removedEntry = show.value.entries?.[index];
  show.value.entries?.splice(index, 1);

  if (removedEntry) {
    setEntryExpanded(removedEntry, false);
  }

  syncEntrySortOrder();
};

const addEntry = (): void => {
  const entries = (show.value.entries ??= []);
  const seasonCount = entries.filter((entry) => entry.type === ShowEntryType.Season).length;

  const nextEntry: ShowEntryFormData = {
    type: ShowEntryType.Season,
    name: `Season ${seasonCount + 1}`,
    sort_order: entries.length,
    episodes: [],
  };

  entries.push(nextEntry);
  setEntryExpanded(nextEntry, true);
};

/**
 * Moves an episode to the end of another entry. It keeps its id, so saving moves it instead of deleting it.
 *
 * @param source The entry the episode is in.
 * @param episode The episode.
 * @param target The entry it moves to.
 * @returns Nothing.
 */
const moveEpisode = (source: ShowEntryFormData, episode: EpisodeFormData, target: ShowEntryFormData): void => {
  // A reactive array's indexOf finds the episode whether it came as the reactive proxy or the raw object.
  const index = source.episodes?.indexOf(episode) ?? -1;

  if (!source.episodes || index === -1) {
    return;
  }

  source.episodes.splice(index, 1);
  (target.episodes ??= []).push(episode);

  renumberItems(source.episodes, 'sequence_number');
  renumberItems(target.episodes, 'sequence_number');
};

const draftEntries = useSortableItems<ShowEntryFormData>(zoneRef, {
  getItems: () => show.value.entries ?? [],
  getKey: getEntryRenderKey,
  setItems: (entries) => {
    show.value.entries = entries;
    syncEntrySortOrder();
  },
});
</script>

<template>
  <form-item-list :has-items="(show.entries?.length ?? 0) > 0">
    <div class="d-flex ga-2 flex-column overflow-auto justify-start" ref="zone">
      <sortable-item v-for="entry in draftEntries" :item="entry" class="d-flex ga-2" :key="getEntryRenderKey(entry)">
        <show-entry-expansion-panel
          :entry="entry"
          :expanded="expandedEntryKeys.includes(getEntryRenderKey(entry))"
          :move-targets="(show.entries ?? []).filter((candidate) => candidate !== entry)"
          :show-title="showTitle"
          style="min-width: 0"
          @move-episode="(episode, target) => moveEpisode(entry, episode, target)"
          @update:expanded="setEntryExpanded(entry, $event)"
        />
        <v-btn
          :disabled="(show.entries?.length ?? 0) === 1"
          color="error"
          icon="mdi-trash-can"
          size="x-small"
          @click.stop="removeEntry(show.entries!.indexOf(entry))"
        />
      </sortable-item>
    </div>

    <template #actions>
      <v-btn size="small" variant="text" @click="addEntry"> {{ t('show.addEntry') }} </v-btn>
    </template>
  </form-item-list>
</template>
