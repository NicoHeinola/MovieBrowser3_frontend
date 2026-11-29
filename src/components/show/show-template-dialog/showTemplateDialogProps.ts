import type { ShowTemplate } from '@/interfaces/api/models/ShowTemplate';
import type { DialogComponentProps } from '@/interfaces/common/dialog/DialogComponentProps';

/** The show template dialog's props; it closes with the loaded template, or nothing when cancelled. */
export interface ShowTemplateDialogProps extends DialogComponentProps<ShowTemplate> {
  /** The link to start with, such as the one the show was last filled in from. */
  initialUrl?: string;
}
