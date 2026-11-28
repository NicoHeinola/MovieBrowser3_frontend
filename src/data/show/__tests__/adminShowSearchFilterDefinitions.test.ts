import { describe, expect, it } from 'vitest';

import { adminShowSearchFilterDefinitions } from '../adminShowSearchFilterDefinitions';

describe('adminShowSearchFilterDefinitions', () => {
  it('gives every filter its own key and URL param', () => {
    const keys = adminShowSearchFilterDefinitions.map((definition) => definition.key);
    const params = adminShowSearchFilterDefinitions.map((definition) => definition.param);

    // Two filters on one param would overwrite each other in the URL.
    expect(keys).toEqual([...new Set(keys)]);
    expect(params).toEqual([...new Set(params)]);
  });
});
