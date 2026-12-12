import type { SnackbarColor } from '@/interfaces/common/snackbar/SnackbarColor';
import type { SnackbarDismissReason } from '@/interfaces/common/snackbar/SnackbarDismissReason';
import type { SnackbarPresetOptions } from '@/interfaces/common/snackbar/SnackbarPresetOptions';

import { useSnackbar } from '@/composables/common/snackbar/useSnackbar';
import { getApiErrorMessage } from '@/utils/common/api/getApiErrorMessage';

/** The API error messages whose toast is still on screen. Every caller shares them. */
const shownAPIErrorMessages = new Set<string>();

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

  /**
   * Shows the error of an API call. One failure can reach several callers, so a message shows only once at a time.
   * @param error - What the call threw.
   * @returns The message, also when its toast was on screen already.
   */
  const showAPIErrorSnackbar = (error: unknown): string => {
    const message = getApiErrorMessage(error);

    if (!shownAPIErrorMessages.has(message)) {
      shownAPIErrorMessages.add(message);
      void showErrorSnackbar(message).finally(() => shownAPIErrorMessages.delete(message));
    }

    return message;
  };

  return {
    showAPIErrorSnackbar,
    showErrorSnackbar,
    showSuccessSnackbar,
    showWarningSnackbar,
  };
};
