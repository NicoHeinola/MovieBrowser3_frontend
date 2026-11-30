import type { Show } from '@/interfaces/api/models/Show';
import type { ShowTitle } from '@/interfaces/api/models/ShowTitle';
import type { Tag } from '@/interfaces/api/models/Tag';

export interface ShowGeneralFormData extends Pick<Show, 'description'> {
  id?: number;
  titles: ({
    id?: number;
  } & Pick<ShowTitle, 'title' | 'is_primary'>)[];
  /** The show's tags, which the app calls categories. */
  tags: Tag[];
}
