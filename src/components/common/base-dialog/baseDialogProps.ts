import type { DialogComponentProps } from '@/interfaces/common/dialog/DialogComponentProps';

export interface BaseDialogProps extends Pick<DialogComponentProps<unknown>, 'modelValue'> {
  maxWidth?: string | number;
  persistent?: boolean;
}
