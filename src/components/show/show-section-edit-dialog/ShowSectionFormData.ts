import type { Tag } from '@/interfaces/api/models/Tag';

export interface ShowSectionFormData {
  id: number;
  /** The show tag (category) whose shows the section lists. A new one is pending until the section saves. */
  tag: Tag | null;
  description: string | null;
  sort_order: number;
}
