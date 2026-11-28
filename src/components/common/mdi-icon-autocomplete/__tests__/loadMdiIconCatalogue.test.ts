import { describe, expect, it } from 'vitest';

import { loadMdiIconCatalogue } from '../loadMdiIconCatalogue';

describe('loadMdiIconCatalogue', () => {
  it('loads every icon name with the mdi- prefix', async () => {
    const icons = await loadMdiIconCatalogue();

    expect(icons.length).toBeGreaterThan(0);
    expect(icons.every((icon) => icon.startsWith('mdi-'))).toBe(true);
    expect(icons).toContain('mdi-abacus');
  });

  it('reads the file once and returns the same list after that', async () => {
    const first = await loadMdiIconCatalogue();
    const second = await loadMdiIconCatalogue();

    expect(second).toBe(first);
  });
});
