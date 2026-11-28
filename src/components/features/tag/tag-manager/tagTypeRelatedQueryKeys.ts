import { ShowQueryKey } from '@/enums/query/showQueryKey';
import { WebsiteQueryKey } from '@/enums/query/websiteQueryKey';
import { TagType } from '@/enums/tag/TagType';

/** For each tag type, the query keys of the lists that show its tag names. A rename or a delete reloads them. */
export const TAG_TYPE_RELATED_QUERY_KEYS: Record<TagType, Record<string, string>> = {
  [TagType.Website]: WebsiteQueryKey,
  [TagType.ShowEntryLink]: ShowQueryKey,
};
