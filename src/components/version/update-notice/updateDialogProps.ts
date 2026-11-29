import type { AvailableUpdate } from './AvailableUpdate';
import type { DialogComponentProps } from '@/interfaces/common/dialog/DialogComponentProps';

/** Props of the update dialog. */
export interface UpdateDialogProps extends DialogComponentProps {
  /** The update to describe. */
  update: AvailableUpdate;
}
