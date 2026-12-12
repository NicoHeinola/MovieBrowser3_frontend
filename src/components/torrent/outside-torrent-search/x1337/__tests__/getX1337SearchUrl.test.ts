import { describe, expect, it } from 'vitest';

import { getX1337SearchUrl } from '../getX1337SearchUrl';

describe('getX1337SearchUrl', () => {
  it('sorts a search of every category, descending for a leading dash', () => {
    expect(getX1337SearchUrl('https://1337x.to', 'dune part two', { category: 'all' }, '-seeders')).toBe(
      'https://1337x.to/sort-search/dune%20part%20two/seeders/desc/1/',
    );
  });

  it('sorts a search of one category, ascending without a dash', () => {
    expect(getX1337SearchUrl('https://1337x.st', 'severance', { category: 'TV' }, 'size')).toBe(
      'https://1337x.st/sort-category-search/severance/TV/size/asc/1/',
    );
  });

  it('keeps a term with slashes and other marks inside its path part', () => {
    expect(getX1337SearchUrl('https://1337x.to', 'AC/DC #1?', {}, '-time')).toBe(
      'https://1337x.to/sort-search/AC%2FDC%20%231%3F/time/desc/1/',
    );
  });

  it("lists a category without a term, else opens the mirror's home page", () => {
    expect(getX1337SearchUrl('https://1337x.to', '', { category: 'Movies' }, '-seeders')).toBe(
      'https://1337x.to/cat/Movies/1/',
    );
    expect(getX1337SearchUrl('https://1337x.to', '', { category: 'all' }, '-seeders')).toBe('https://1337x.to/');
  });
});
