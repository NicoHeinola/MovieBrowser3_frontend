import type { MalAnime } from '@/interfaces/api/models/MalAnime';
import type { DialogComponentProps } from '@/interfaces/common/dialog/DialogComponentProps';

/** The MyAnimeList search dialog's props; it closes with the picked anime, or nothing when cancelled. */
export interface MalSearchDialogProps extends DialogComponentProps<MalAnime> {
  /** The name to search for straight away, such as the show's title. */
  initialSearch?: string;
}
