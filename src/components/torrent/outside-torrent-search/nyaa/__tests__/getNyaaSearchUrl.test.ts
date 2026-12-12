import { describe, expect, it } from 'vitest';

import { getNyaaSearchUrl } from '../getNyaaSearchUrl';

describe('getNyaaSearchUrl', () => {
  it("builds nyaa's query, descending for a leading dash", () => {
    expect(getNyaaSearchUrl('https://nyaa.si', 'tanya the evil', { category: '1_2', trust: '0' }, '-size')).toBe(
      'https://nyaa.si/?f=0&c=1_2&q=tanya+the+evil&s=size&o=desc',
    );
  });

  it('searches everything for missing filters and sorts ascending without a dash', () => {
    expect(getNyaaSearchUrl('https://nyaa.land', '', {}, 'id')).toBe('https://nyaa.land/?f=0&c=0_0&q=&s=id&o=asc');
    expect(getNyaaSearchUrl('https://nyaa.land', '', { trust: '2' }, '-seeders')).toBe(
      'https://nyaa.land/?f=2&c=0_0&q=&s=seeders&o=desc',
    );
  });
});
