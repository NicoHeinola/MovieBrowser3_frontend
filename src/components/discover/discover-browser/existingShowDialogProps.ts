import type { DialogComponentProps } from '@/interfaces/common/dialog/DialogComponentProps';

/** The props of the dialog that picks a show for a discover title; it closes with the show's id. */
export interface ExistingShowDialogProps extends DialogComponentProps<number> {
  /** The discover title that goes into a show. */
  name: string;
}
