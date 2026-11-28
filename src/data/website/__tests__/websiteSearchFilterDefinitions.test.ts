import { describe, expect, it } from 'vitest';

import { websiteSearchFilterDefinitions } from '../websiteSearchFilterDefinitions';

describe('websiteSearchFilterDefinitions', () => {
  it('gives every filter its own key and URL param', () => {
    const keys = websiteSearchFilterDefinitions.map((definition) => definition.key);
    const params = websiteSearchFilterDefinitions.map((definition) => definition.param);

    // Two filters on one param would overwrite each other in the URL.
    expect(keys).toEqual([...new Set(keys)]);
    expect(params).toEqual([...new Set(params)]);
  });
});
