import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AniListSeasonFilter } from '../AniListSeasonFilter';
import { getAniListSeasonParams } from '../getAniListSeasonParams';

describe('getAniListSeasonParams', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 12));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('sends the last season', () => {
    expect(getAniListSeasonParams(AniListSeasonFilter.LastSeason)).toEqual({ season: 'summer', season_year: '2026' });
  });

  it('sends this season, counted from today', () => {
    expect(getAniListSeasonParams(AniListSeasonFilter.ThisSeason)).toEqual({ season: 'fall', season_year: '2026' });
  });

  it('sends the next season, which can be in the next year', () => {
    expect(getAniListSeasonParams(AniListSeasonFilter.NextSeason)).toEqual({ season: 'winter', season_year: '2027' });
  });

  it('sends a named earlier season as it is', () => {
    expect(getAniListSeasonParams('2010-spring')).toEqual({ season: 'spring', season_year: '2010' });
  });

  it('sends nothing for every season or a value it does not know', () => {
    expect(getAniListSeasonParams(AniListSeasonFilter.Any)).toEqual({});
    expect(getAniListSeasonParams('later')).toEqual({});
  });
});
