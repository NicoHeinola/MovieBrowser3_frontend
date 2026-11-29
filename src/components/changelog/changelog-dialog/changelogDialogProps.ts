import type { ReleasedChangelogEntry } from '@/interfaces/changelog/ReleasedChangelogEntry';
import type { DialogComponentProps } from '@/interfaces/common/dialog/DialogComponentProps';

/** Props of the "What's new" dialog. */
export interface ChangelogDialogProps extends DialogComponentProps {
  /** The updates the user has not seen yet, newest first. */
  entries: ReleasedChangelogEntry[];
}
