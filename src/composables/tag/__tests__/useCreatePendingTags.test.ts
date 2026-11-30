import type { Tag } from '@/interfaces/api/models/Tag';
import type * as VueQuery from '@tanstack/vue-query';
import { QueryClient } from '@tanstack/vue-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TagQueryKey } from '@/enums/tag/tagQueryKey';
import { TagType } from '@/enums/tag/TagType';
import { WebsiteQueryKey } from '@/enums/website/websiteQueryKey';
import { tagService } from '@/services/tag/tagService';
import { useCreatePendingTags } from '../useCreatePendingTags';

const queryClient = new QueryClient();

vi.mock('@tanstack/vue-query', async (importOriginal) => ({
  ...(await importOriginal<typeof VueQuery>()),
  useQueryClient: () => queryClient,
}));

vi.mock('@/services/tag/tagService', () => ({
  tagService: {
    create: vi.fn(),
  },
}));

describe('useCreatePendingTags', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    queryClient.clear();
  });

  it('creates the pending tags of its type and puts the saved tags in their place', async () => {
    vi.mocked(tagService.create)
      .mockResolvedValueOnce({ id: 20, name: 'music', icon: null })
      .mockResolvedValueOnce({ id: 21, name: 'art', icon: 'mdi-palette' });

    // A pending tag keeps the icon picked for it, and the backend gets it
    const tags: Tag[] = [
      { id: 4, name: 'docs', icon: null },
      { id: -1, name: 'music', icon: null },
      { id: -2, name: 'art', icon: 'mdi-palette' },
    ];

    await useCreatePendingTags().createPendingTags(TagType.Website, [tags]);

    expect(tagService.create).toHaveBeenCalledTimes(2);
    expect(tagService.create).toHaveBeenNthCalledWith(1, { type: TagType.Website, name: 'music', icon: null });
    expect(tagService.create).toHaveBeenNthCalledWith(2, { type: TagType.Website, name: 'art', icon: 'mdi-palette' });
    expect(tags).toEqual([
      { id: 4, name: 'docs', icon: null },
      { id: 20, name: 'music', icon: null },
      { id: 21, name: 'art', icon: 'mdi-palette' },
    ]);
  });

  it('creates a name used in two lists once, ignoring case', async () => {
    const trailer: Tag = { id: 30, name: 'Trailer' };
    vi.mocked(tagService.create).mockResolvedValueOnce(trailer);

    const firstLink: Tag[] = [{ id: -1, name: 'Trailer' }];
    const secondLink: Tag[] = [{ id: -1, name: 'trailer' }];

    await useCreatePendingTags().createPendingTags(TagType.ShowEntryLink, [firstLink, secondLink]);

    expect(tagService.create).toHaveBeenCalledOnce();
    expect(tagService.create).toHaveBeenCalledWith({ type: TagType.ShowEntryLink, name: 'Trailer' });
    expect(firstLink).toEqual([trailer]);
    expect(secondLink).toEqual([trailer]);
  });

  it('reloads every tag list once tags are created', async () => {
    vi.mocked(tagService.create).mockResolvedValue({ id: 20, name: 'music' });
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');

    await useCreatePendingTags().createPendingTags(TagType.Website, [[{ id: -1, name: 'music' }]]);

    const [filters] = invalidateQueries.mock.calls[0] ?? [];
    for (const queryKey of Object.values(TagQueryKey)) {
      queryClient.setQueryData([queryKey], []);
    }
    queryClient.setQueryData([WebsiteQueryKey.AdminWebsites], []);

    expect(invalidateQueries).toHaveBeenCalledOnce();
    expect(
      queryClient
        .getQueryCache()
        .findAll(filters)
        .map((query) => query.queryKey[0]),
    ).toEqual(Object.values(TagQueryKey));
    invalidateQueries.mockRestore();
  });

  it('does nothing without pending tags', async () => {
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    const tags: Tag[] = [{ id: 4, name: 'docs' }];

    await useCreatePendingTags().createPendingTags(TagType.Website, [tags]);

    expect(tagService.create).not.toHaveBeenCalled();
    expect(invalidateQueries).not.toHaveBeenCalled();
    expect(tags).toEqual([{ id: 4, name: 'docs' }]);
    invalidateQueries.mockRestore();
  });

  it('keeps the created tags after a failure, so a retry only creates the rest', async () => {
    const error = new Error('The name has already been taken.');
    vi.mocked(tagService.create).mockResolvedValueOnce({ id: 20, name: 'music' }).mockRejectedValueOnce(error);

    const tags: Tag[] = [
      { id: -1, name: 'music' },
      { id: -2, name: 'Docs' },
    ];
    const { createPendingTags } = useCreatePendingTags();

    await expect(createPendingTags(TagType.Website, [tags])).rejects.toBe(error);

    expect(tags).toEqual([
      { id: 20, name: 'music' },
      { id: -2, name: 'Docs' },
    ]);

    vi.mocked(tagService.create).mockResolvedValueOnce({ id: 22, name: 'Docs' });
    await createPendingTags(TagType.Website, [tags]);

    expect(tagService.create).toHaveBeenLastCalledWith({ type: TagType.Website, name: 'Docs' });
    expect(tags).toEqual([
      { id: 20, name: 'music' },
      { id: 22, name: 'Docs' },
    ]);
  });
});
