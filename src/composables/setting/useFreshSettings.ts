import { onMounted } from 'vue';

import { useCommonSnackbar } from '@/composables/common/snackbar/useCommonSnackbar';
import { useSettingStore } from '@/stores/setting/useSettingStore';

/**
 * Reads the settings again when a page that edits them opens. A video base folder move or another page may have
 * changed them since they were cached.
 * @returns Nothing.
 */
export const useFreshSettings = (): void => {
  const { showAPIErrorSnackbar } = useCommonSnackbar();
  const settingStore = useSettingStore();

  onMounted(async () => {
    try {
      await settingStore.reloadSettings();
    } catch (error: unknown) {
      showAPIErrorSnackbar(error);
    }
  });
};
