import { describe, expect, it } from 'vitest';

import { nyaaSite } from '../nyaaSite';

describe('nyaaSite', () => {
  it("offers each filter's empty and default value as an option", () => {
    for (const filter of nyaaSite.filters) {
      const values = filter.options.map((option) => option.value);

      expect(values).toContain(filter.emptyValue);
      expect(values).toContain(filter.defaultValue);
    }
  });
});
