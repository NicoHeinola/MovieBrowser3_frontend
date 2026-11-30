import type { TagType } from '@/enums/tag/TagType';

export interface CreateTagRequest {
  type: TagType;
  name: string;
  icon?: string | null;
}
