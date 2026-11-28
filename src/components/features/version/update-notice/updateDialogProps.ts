import type { AvailableUpdate } from './AvailableUpdate';
import type { DialogComponentProps } from '@/components/layouts/dialog-provider';

/** Props of the update dialog. */
export interface UpdateDialogProps extends DialogComponentProps {
  /** The update to describe. */
  update: AvailableUpdate;
}
