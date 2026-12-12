import { describe, expect, it } from 'vitest';

import { x1337Site } from '../x1337Site';

describe('x1337Site', () => {
  it("offers each filter's empty and default value as an option", () => {
    for (const filter of x1337Site.filters) {
      const values = filter.options.map((option) => option.value);

      expect(values).toContain(filter.emptyValue);
      expect(values).toContain(filter.defaultValue);
    }
  });
});
