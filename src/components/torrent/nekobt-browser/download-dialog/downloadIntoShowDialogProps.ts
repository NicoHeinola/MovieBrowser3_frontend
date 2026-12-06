import type { DownloadableTorrent } from './DownloadableTorrent';
import type { DialogComponentProps } from '@/interfaces/common/dialog/DialogComponentProps';

/** The props of the dialog that sends torrents into a show; it opens that show's editor itself. */
export interface DownloadIntoShowDialogProps extends DialogComponentProps<void> {
  /** One torrent or more, all for the same show. */
  torrents: DownloadableTorrent[];
}
