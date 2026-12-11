import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AniListAnimeSort } from '../../AniListAnimeSort';
import { getAniListDiscoverRowQuery } from '../getAniListDiscoverRowQuery';

const row = { titleKey: 'title', subtitleKey: 'subtitle', icon: 'mdi-star' };

describe('getAniListDiscoverRowQuery', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 11));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('asks for the first page in the row order, of every season', () => {
    expect(getAniListDiscoverRowQuery({ ...row, sort: AniListAnimeSort.BestScore })).toEqual({
      sort: '-score',
      page: { number: 1 },
    });
  });

  it('asks for a season counted from today', () => {
    const query = getAniListDiscoverRowQuery({ ...row, sort: AniListAnimeSort.MostPopular, seasonsAhead: 1 });

    expect(query).toEqual({
      sort: '-popularity',
      filter: { season: 'winter', season_year: '2027' },
      page: { number: 1 },
    });
  });
});
