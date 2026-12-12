import type { AnimeSearchSource } from '@/enums/anime/AnimeSearchSource';
import type { AnimeSearchResult } from '@/interfaces/anime/AnimeSearchResult';
import type { DialogComponentProps } from '@/interfaces/common/dialog/DialogComponentProps';

/** The anime search dialog's props; it closes with the picked anime, or nothing when cancelled. */
export interface AnimeSearchDialogProps extends DialogComponentProps<AnimeSearchResult> {
  /** The site to search. */
  source: AnimeSearchSource;
  /** The name to search for straight away, such as the show's title. */
  initialSearch?: string;
}
