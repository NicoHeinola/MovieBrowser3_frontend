import { ShowQueryKey } from '@/enums/show/showQueryKey';
import { TagType } from '@/enums/tag/TagType';
import { WebsiteQueryKey } from '@/enums/website/websiteQueryKey';

/** For each tag type, the query keys of the lists that show its tag names. A rename, merge or delete reloads them. */
export const TAG_TYPE_RELATED_QUERY_KEYS: Record<TagType, Record<string, string>> = {
  [TagType.Website]: WebsiteQueryKey,
  [TagType.ShowEntryLink]: ShowQueryKey,
  [TagType.Show]: ShowQueryKey,
};
