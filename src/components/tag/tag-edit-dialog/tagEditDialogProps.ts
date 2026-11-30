import type { TagType } from '@/enums/tag/TagType';
import type { Tag } from '@/interfaces/api/models/Tag';
import type { DialogComponentProps } from '@/interfaces/common/dialog/DialogComponentProps';

/** The props of the tag edit dialog. */
export interface TagEditDialogProps extends DialogComponentProps<boolean> {
  /** The type of the edited tag, for the words of its texts. */
  type: TagType;
  /** Every tag of the edited tag's type, whose names the edited tag can't take. */
  tags: Tag[];
  /**
   * Keeps the name and icon: the tags table saves them at once, a tag field keeps them as a pending tag. The dialog
   * stays open when it throws.
   */
  save: (tag: Tag) => Promise<void>;
}

/** What a caller passes to `showDialog` for the tag edit dialog: its props and the tag to edit. */
export type TagEditDialogOpenProps = Pick<TagEditDialogProps, 'type' | 'tags' | 'save'> & { tag: Tag };
