import type { Tag } from '@/interfaces/api/models/Tag';
import type * as VueQuery from '@tanstack/vue-query';
import { QueryClient } from '@tanstack/vue-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TagType } from '@/enums/tag/TagType';
import { tagService } from '@/services/tag/tagService';
import { useLinkTagGuess } from '../useLinkTagGuess';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

vi.mock('@tanstack/vue-query', async (importOriginal) => ({
  ...(await importOriginal<typeof VueQuery>()),
  useQueryClient: () => queryClient,
}));

vi.mock('@/services/tag/tagService', () => ({
  tagService: {
    list: vi.fn(),
  },
}));

const MAL_URL = 'https://myanimelist.net/anime/16498';

/**
 * Makes the backend list these link tags.
 * @param tags - The saved link tags.
 * @returns Nothing.
 */
const mockSavedTags = (tags: Tag[]): void => {
  vi.mocked(tagService.list).mockResolvedValue({
    data: tags,
    meta: { current_page: 1, last_page: 1, per_page: tags.length, total: tags.length },
  });
};

describe('useLinkTagGuess', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    queryClient.clear();
  });

  it('finds a saved tag named MAL in any case for a MyAnimeList link, from the link tags', async () => {
    const mal = { id: 2, name: ' mal ' };
    mockSavedTags([{ id: 1, name: 'Trailer' }, mal]);

    await expect(useLinkTagGuess().guessLinkTag(MAL_URL, [])).resolves.toEqual(mal);
    expect(tagService.list).toHaveBeenCalledWith(TagType.ShowEntryLink, { sort: 'name', page: { number: 0, size: 0 } });
  });

  it("prefers the site's own name over its other names", async () => {
    const myAnimeList = { id: 3, name: 'myanimelist' };
    mockSavedTags([{ id: 2, name: 'MAL' }, myAnimeList]);

    await expect(useLinkTagGuess().guessLinkTag(MAL_URL, [])).resolves.toEqual(myAnimeList);
  });

  it("finds a tag whose name starts with the site's name", async () => {
    const tag = { id: 4, name: 'MyAnimeList (MAL)' };
    mockSavedTags([{ id: 1, name: 'Trailer' }, tag]);

    await expect(useLinkTagGuess().guessLinkTag('https://www.myanimelist.net/anime/1', [])).resolves.toEqual(tag);
  });

  it('reuses a pending tag that the form already uses', async () => {
    const pending = { id: -1, name: 'TVmaze' };
    mockSavedTags([]);

    await expect(useLinkTagGuess().guessLinkTag('https://www.tvmaze.com/shows/1', [pending])).resolves.toBe(pending);
  });

  it("makes a pending tag with a known site's name, below the pending ids the form uses", async () => {
    mockSavedTags([{ id: 1, name: 'Trailer' }]);

    await expect(useLinkTagGuess().guessLinkTag(MAL_URL, [{ id: -2, name: 'Wiki' }])).resolves.toEqual({
      id: -3,
      name: 'MyAnimeList',
      icon: null,
    });
  });

  it('names an unknown site after its address', async () => {
    mockSavedTags([]);

    await expect(useLinkTagGuess().guessLinkTag('https://anidb.net/anime/1', [])).resolves.toEqual({
      id: -1,
      name: 'Anidb',
      icon: null,
    });
  });

  it('does not match names that only contain the site name', async () => {
    mockSavedTags([{ id: 1, name: 'Malware' }]);

    await expect(useLinkTagGuess().guessLinkTag(MAL_URL, [])).resolves.toEqual({
      id: -1,
      name: 'MyAnimeList',
      icon: null,
    });
  });

  it('gives no tag for an address that is not valid, without loading the tags', async () => {
    await expect(useLinkTagGuess().guessLinkTag('myanimelist anime', [])).resolves.toBeNull();
    expect(tagService.list).not.toHaveBeenCalled();
  });

  it('gives no tag when the saved tags fail to load', async () => {
    vi.mocked(tagService.list).mockRejectedValue(new Error('offline'));

    await expect(useLinkTagGuess().guessLinkTag(MAL_URL, [])).resolves.toBeNull();
  });

  it('gives a link without a tag the tag of its site', async () => {
    const tvmaze = { id: 5, name: 'TVmaze' };
    mockSavedTags([tvmaze]);
    const link = { url: ' https://www.tvmaze.com/shows/1 ', tags: [] };

    await useLinkTagGuess().fillMissingLinkTag(link, []);

    expect(link.tags).toEqual([tvmaze]);
  });

  it('keeps the tag of a link that has one, without loading the tags', async () => {
    const trailer = { id: 1, name: 'Trailer' };
    const link = { url: MAL_URL, tags: [trailer] };

    await useLinkTagGuess().fillMissingLinkTag(link, []);

    expect(link.tags).toEqual([trailer]);
    expect(tagService.list).not.toHaveBeenCalled();
  });

  it('keeps a tag the user picked while the tags loaded', async () => {
    const picked = { id: 1, name: 'Trailer' };
    const link: { url: string; tags: Tag[] } = { url: MAL_URL, tags: [] };
    vi.mocked(tagService.list).mockImplementation(async () => {
      link.tags = [picked];
      return { data: [], meta: { current_page: 1, last_page: 1, per_page: 0, total: 0 } };
    });

    await useLinkTagGuess().fillMissingLinkTag(link, []);

    expect(link.tags).toEqual([picked]);
  });

  it('gives a link with an address that is not a web address no tag', async () => {
    const link = { url: 'javascript:alert(1)', tags: [] };

    await useLinkTagGuess().fillMissingLinkTag(link, []);

    expect(link.tags).toEqual([]);
    expect(tagService.list).not.toHaveBeenCalled();
  });
});
