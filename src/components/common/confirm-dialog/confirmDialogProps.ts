import type { DialogComponentProps } from '@/components/app/dialog-provider';
import type { BaseDialogProps } from '@/components/common/base-dialog';

export interface ConfirmDialogProps extends BaseDialogProps, Omit<DialogComponentProps<boolean>, 'modelValue'> {
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmColor?: string;
}
