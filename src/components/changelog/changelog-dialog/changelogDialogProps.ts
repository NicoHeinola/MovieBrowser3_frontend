import type { DialogComponentProps } from '@/components/app/dialog-provider';
import type { ReleasedChangelogEntry } from '@/interfaces/changelog/ReleasedChangelogEntry';

/** Props of the "What's new" dialog. */
export interface ChangelogDialogProps extends DialogComponentProps {
  /** The updates the user has not seen yet, newest first. */
  entries: ReleasedChangelogEntry[];
}
