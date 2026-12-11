import { describe, expect, it } from 'vitest';
import { CinemetaCatalog } from '../CinemetaCatalog';
import { getCinemetaCatalog } from '../getCinemetaCatalog';

describe('getCinemetaCatalog', () => {
  it("asks for the sort's catalog without a search", () => {
    expect(getCinemetaCatalog('', CinemetaCatalog.ImdbRating)).toBe(CinemetaCatalog.ImdbRating);
  });

  it('asks for the top catalog with a search, the only one that can search', () => {
    expect(getCinemetaCatalog('breaking', CinemetaCatalog.Year)).toBe(CinemetaCatalog.Top);
  });
});
