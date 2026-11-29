import type { SnackbarApi } from '@/interfaces/common/snackbar/SnackbarApi';
import { inject } from 'vue';

import { snackbarApiKey } from './snackbarApiKey';

/**
 * Shows snackbars. `SnackbarProvider` in the app frame mounts them.
 * @returns The snackbar API.
 */
export const useSnackbar = (): SnackbarApi => {
  const snackbar = inject(snackbarApiKey, null);

  if (snackbar === null) {
    throw new Error('useSnackbar must be used within SnackbarProvider.');
  }

  return snackbar;
};
