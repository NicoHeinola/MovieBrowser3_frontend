import type { SnackbarColor } from '@/interfaces/common/snackbar/SnackbarColor';
import type { SnackbarDismissReason } from '@/interfaces/common/snackbar/SnackbarDismissReason';
import type { SnackbarLocation } from '@/interfaces/common/snackbar/SnackbarLocation';

export interface QueuedSnackbar {
  closable: boolean;
  color: SnackbarColor;
  location: SnackbarLocation;
  onDismiss?: (reason: SnackbarDismissReason) => void;
  text: string;
  timeout: number;
  variant: 'tonal';
}
