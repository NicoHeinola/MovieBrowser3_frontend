import type { Show } from '@/interfaces/api/models/Show';

import { describe, expect, it } from 'vitest';

import { getShowDraft } from '../getShowDraft';

const trailerTag = { id: 3, name: 'Trailer', icon: null };

describe('getShowDraft', () => {
  it('fills the tag lists that the API left out', () => {
    const show = {
      id: 1,
      entries: [
        { id: 10, links: [{ id: 20, url: 'https://example.com', tag_ids: [] }] },
        { id: 11, links: [{ id: 21, url: 'https://example.com/trailer', tag_ids: [3], tags: [trailerTag] }] },
      ],
    } as unknown as Show;

    const draft = getShowDraft(show);

    expect(draft.tags).toEqual([]);
    expect(draft.entries?.[0]?.links?.[0]?.tags).toEqual([]);
    expect(draft.entries?.[1]?.links?.[0]?.tags).toEqual([trailerTag]);
  });

  it('adds no keys the show does not have', () => {
    const draft = getShowDraft({ id: 1, tags: [] } as unknown as Show);

    expect(Object.keys(draft)).toEqual(['id', 'tags']);
  });

  it('copies the show, so editing the draft leaves the show untouched', () => {
    const show = { id: 1, tags: [] } as unknown as Show;

    getShowDraft(show).tags.push(trailerTag);

    expect(show.tags).toEqual([]);
  });
});
