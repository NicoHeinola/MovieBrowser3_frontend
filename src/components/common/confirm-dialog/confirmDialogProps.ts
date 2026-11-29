import type { BaseDialogProps } from '@/components/common/base-dialog';
import type { DialogComponentProps } from '@/interfaces/common/dialog/DialogComponentProps';

export interface ConfirmDialogProps extends BaseDialogProps, Omit<DialogComponentProps<boolean>, 'modelValue'> {
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmColor?: string;
}
