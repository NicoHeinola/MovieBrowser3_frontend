import type { Tag } from '@/interfaces/api/models/Tag';
import type { PaginatedResponse } from '@/interfaces/api/responses/PaginatedResponse';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TagType } from '@/enums/tag/TagType';
import { apiClient } from '@/plugins/api/apiClient';

import { tagService } from '../tagService';

vi.mock('@/plugins/api/apiClient', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

const createResponse = <T>(data: T): { data: T } => ({ data });

describe('tagService', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('lists the tags of one type and gets a tag', async () => {
    const tag: Tag = { id: 5, name: 'docs', taggables_count: 2 };
    const paginated: PaginatedResponse<Tag> = {
      data: [tag],
      meta: { current_page: 1, last_page: 1, per_page: 0, total: 1 },
    };

    vi.mocked(apiClient.get)
      .mockResolvedValueOnce(createResponse(paginated))
      .mockResolvedValueOnce(createResponse(tag));

    await expect(
      tagService.list(TagType.Website, { sort: 'name', filter: { search: 'do' }, page: { number: 0, size: 0 } }),
    ).resolves.toEqual(paginated);
    await expect(tagService.get(5)).resolves.toEqual(tag);

    expect(apiClient.get).toHaveBeenNthCalledWith(1, 'tags', {
      params: { sort: 'name', filter: { search: 'do', type: 'website' }, page: { number: 0, size: 0 } },
    });
    expect(apiClient.get).toHaveBeenNthCalledWith(2, 'tags/5');
  });

  it('adds the type filter to a query without filters', async () => {
    vi.mocked(apiClient.get).mockResolvedValue(createResponse({ data: [], meta: {} }));

    await tagService.list(TagType.ShowEntryLink, { page: { number: 1, size: 50 } });

    expect(apiClient.get).toHaveBeenCalledWith('tags', {
      params: { filter: { type: 'show_entry_link' }, page: { number: 1, size: 50 } },
    });
  });

  it('creates and updates tags', async () => {
    vi.mocked(apiClient.post).mockResolvedValue(createResponse({ id: 6, name: 'ui' }));
    vi.mocked(apiClient.patch).mockResolvedValue(createResponse({ id: 6, name: 'design' }));

    await expect(tagService.create({ type: TagType.Website, name: 'ui' })).resolves.toEqual({ id: 6, name: 'ui' });
    await expect(tagService.update(6, { name: 'design' })).resolves.toEqual({ id: 6, name: 'design' });

    expect(apiClient.post).toHaveBeenCalledWith('tags', { type: 'website', name: 'ui' });
    expect(apiClient.patch).toHaveBeenCalledWith('tags/6', { name: 'design' });
  });

  it('merges a tag into another one', async () => {
    vi.mocked(apiClient.post).mockResolvedValue(createResponse({ id: 7, name: 'design' }));

    await expect(tagService.merge(6, 7)).resolves.toEqual({ id: 7, name: 'design' });

    expect(apiClient.post).toHaveBeenCalledWith('tags/6/merge', { into_tag_id: 7 });
  });

  it('deletes tags', async () => {
    vi.mocked(apiClient.delete).mockResolvedValue(createResponse(undefined));

    await expect(tagService.remove(6)).resolves.toBeUndefined();

    expect(apiClient.delete).toHaveBeenCalledWith('tags/6');
  });
});
