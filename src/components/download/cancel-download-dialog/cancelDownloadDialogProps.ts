import type { Download } from '@/interfaces/api/models/Download';
import type { DialogComponentProps } from '@/interfaces/common/dialog/DialogComponentProps';

/** The cancel dialog's props; it closes with true once the download is cancelled. */
export interface CancelDownloadDialogProps extends DialogComponentProps<boolean> {
  download: Download;
}
