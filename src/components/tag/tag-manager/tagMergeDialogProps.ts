import type { TagType } from '@/enums/tag/TagType';
import type { Tag } from '@/interfaces/api/models/Tag';
import type { DialogComponentProps } from '@/interfaces/common/dialog/DialogComponentProps';

/** The props of the tag merge dialog. */
export interface TagMergeDialogProps extends DialogComponentProps<boolean> {
  /** The type of the tags, for the words of the texts. */
  type: TagType;
  /** The tag that goes away. */
  tag: Tag;
  /** Merges the tag into the picked one. The dialog stays open when it throws. */
  merge: (intoTag: Tag) => Promise<void>;
}

/** What a caller passes to `showDialog` for the tag merge dialog. */
export type TagMergeDialogOpenProps = Pick<TagMergeDialogProps, 'type' | 'tag' | 'merge'>;
