import type { DialogComponentProps } from '@/components/app/dialog-provider';

export interface BaseDialogProps extends Pick<DialogComponentProps<unknown>, 'modelValue'> {
  maxWidth?: string | number;
  persistent?: boolean;
}
