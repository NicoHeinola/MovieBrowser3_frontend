import type { SnackbarColor } from '@/interfaces/common/snackbar/SnackbarColor';
import type { SnackbarDismissReason } from '@/interfaces/common/snackbar/SnackbarDismissReason';
import type { SnackbarPresetOptions } from '@/interfaces/common/snackbar/SnackbarPresetOptions';

import { useSnackbar } from '@/composables/common/snackbar/useSnackbar';
import { getApiErrorMessage } from '@/utils/common/api/getApiErrorMessage';

export const useCommonSnackbar = () => {
  const { showSnackbar } = useSnackbar();

  const showPresetSnackbar = (
    presetColor: SnackbarColor,
    presetTimeout: number,
    messageText: string,
    overrides?: SnackbarPresetOptions,
  ): Promise<SnackbarDismissReason> => {
    return showSnackbar({
      message: messageText,
      color: presetColor,
      timeout: overrides?.timeout ?? presetTimeout,
      location: overrides?.location,
      closable: overrides?.closable,
    });
  };

  const showSuccessSnackbar = (message: string, overrides?: SnackbarPresetOptions) =>
    showPresetSnackbar('success', 3000, message, overrides);

  const showErrorSnackbar = (message: string, overrides?: SnackbarPresetOptions) =>
    showPresetSnackbar('error', 8000, message, overrides);

  const showWarningSnackbar = (message: string, overrides?: SnackbarPresetOptions) =>
    showPresetSnackbar('warning', 6000, message, overrides);

  const showAPIErrorSnackbar = (error: unknown): string => {
    const message = getApiErrorMessage(error);

    showErrorSnackbar(message);

    return message;
  };

  return {
    showAPIErrorSnackbar,
    showErrorSnackbar,
    showSuccessSnackbar,
    showWarningSnackbar,
  };
};
