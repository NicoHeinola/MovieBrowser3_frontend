import { describe, expect, it } from 'vitest';

import { userSearchFilterDefinitions } from '../userSearchFilterDefinitions';

describe('userSearchFilterDefinitions', () => {
  it('gives every filter its own key and URL param', () => {
    const keys = userSearchFilterDefinitions.map((definition) => definition.key);
    const params = userSearchFilterDefinitions.map((definition) => definition.param);

    // Two filters on one param would overwrite each other in the URL.
    expect(keys).toEqual([...new Set(keys)]);
    expect(params).toEqual([...new Set(params)]);
  });
});
