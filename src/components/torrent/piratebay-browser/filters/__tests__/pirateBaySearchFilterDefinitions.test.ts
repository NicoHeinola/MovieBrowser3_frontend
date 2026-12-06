import { describe, expect, it } from 'vitest';

import { SearchFilterType } from '@/enums/common/search/SearchFilterType';
import { pirateBaySearchFilterDefinitions } from '../pirateBaySearchFilterDefinitions';

describe('pirateBaySearchFilterDefinitions', () => {
  it('has unique keys and URL params, none of them the search or sort params', () => {
    const keys = pirateBaySearchFilterDefinitions.map((definition) => definition.key);
    const params = pirateBaySearchFilterDefinitions.map((definition) => definition.param);

    expect(new Set(keys).size).toBe(keys.length);
    expect(new Set(params).size).toBe(params.length);
    expect(params).not.toContain('q');
    expect(params).not.toContain('sort');
  });

  it('turns excluded kinds into the kinds left, as the site only takes allowed ones', () => {
    const kind = pirateBaySearchFilterDefinitions.find((definition) => definition.key === 'kind');
    if (kind?.type !== SearchFilterType.Chips || typeof kind.api !== 'function') {
      throw new Error('The kind filter is a chips filter with its own params');
    }

    expect(kind.api({ included: [], excluded: ['other_video'] })).toEqual({ kinds: ['movie', 'tv'] });
    expect(kind.api({ included: ['tv'], excluded: [] })).toEqual({ kinds: ['tv'] });
    expect(kind.api({ included: [], excluded: [] })).toEqual({});
  });
});
