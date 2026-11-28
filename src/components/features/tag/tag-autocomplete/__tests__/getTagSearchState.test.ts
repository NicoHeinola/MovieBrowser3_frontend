import type { Tag } from '@/interfaces/api/models/Tag';

import { describe, expect, it } from 'vitest';

import { getTagSearchState } from '../getTagSearchState';

const tags: Tag[] = [
  { id: 1, name: 'Docs' },
  { id: 2, name: 'tools' },
  { id: -1, name: 'recipes' },
];

describe('getTagSearchState', () => {
  it('offers nothing for a blank search', () => {
    expect(getTagSearchState(' '.repeat(3), tags, [])).toEqual({
      name: '',
      exactMatch: undefined,
      canCreate: false,
      hasVisibleMatches: true,
    });
    expect(getTagSearchState(null, tags, []).canCreate).toBe(false);
  });

  it('allows creating a name no tag has, even when nothing matches', () => {
    const state = getTagSearchState('  Music ', tags, []);

    expect(state.name).toBe('Music');
    expect(state.canCreate).toBe(true);
    expect(state.hasVisibleMatches).toBe(false);
  });

  it('allows creating a name that only partly matches a tag', () => {
    const state = getTagSearchState('doc', tags, []);

    expect(state.canCreate).toBe(true);
    expect(state.hasVisibleMatches).toBe(true);
  });

  it('finds an exact match ignoring case, including pending tags, and blocks creating it', () => {
    expect(getTagSearchState('DOCS', tags, []).exactMatch).toEqual(tags[0]);
    expect(getTagSearchState('DOCS', tags, []).canCreate).toBe(false);
    expect(getTagSearchState('Recipes', tags, []).exactMatch).toEqual(tags[2]);
  });

  it('ignores selected tags when deciding what the list shows', () => {
    const state = getTagSearchState('doc', tags, [1]);

    expect(state.hasVisibleMatches).toBe(false);
    expect(state.canCreate).toBe(true);
  });
});
