import type { DialogComponentProps } from '@/interfaces/common/dialog/DialogComponentProps';

/** The props of the show section edit dialog. */
export interface ShowSectionEditDialogProps extends DialogComponentProps<boolean> {
  /** Categories (show tags) that other sections use; the backend allows one section per category. */
  usedTagIds?: number[];
}
