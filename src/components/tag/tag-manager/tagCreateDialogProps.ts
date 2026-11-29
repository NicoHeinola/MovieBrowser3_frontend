import type { TagType } from '@/enums/tag/TagType';
import type { Tag } from '@/interfaces/api/models/Tag';
import type { DialogComponentProps } from '@/interfaces/common/dialog/DialogComponentProps';

/** The props of the tag create dialog. */
export interface TagCreateDialogProps extends DialogComponentProps<boolean> {
  /** What the new tag goes on. */
  type: TagType;
  /** Every tag of that type, whose names the new tag can't take. */
  tags: Tag[];
}
