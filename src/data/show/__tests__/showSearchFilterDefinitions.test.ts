import { describe, expect, it } from 'vitest';

import { showSearchFilterDefinitions } from '../showSearchFilterDefinitions';

describe('showSearchFilterDefinitions', () => {
  it('gives every filter its own key and URL param', () => {
    const keys = showSearchFilterDefinitions.map((definition) => definition.key);
    const params = showSearchFilterDefinitions.map((definition) => definition.param);

    // Two filters on one param would overwrite each other in the URL.
    expect(keys).toEqual([...new Set(keys)]);
    expect(params).toEqual([...new Set(params)]);
  });
});
