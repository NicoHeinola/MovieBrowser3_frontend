import { describe, expect, it } from 'vitest';
import { AniListSeason } from '../AniListSeason';
import { getEarlierAniListSeasons } from '../getEarlierAniListSeasons';

describe('getEarlierAniListSeasons', () => {
  it('lists the seasons before the current one, newest first', () => {
    expect(getEarlierAniListSeasons(new Date(2026, 1, 1)).slice(0, 3)).toEqual([
      { season: AniListSeason.Fall, year: 2025 },
      { season: AniListSeason.Summer, year: 2025 },
      { season: AniListSeason.Spring, year: 2025 },
    ]);
  });

  it('ends at winter 1900', () => {
    expect(getEarlierAniListSeasons(new Date(2026, 1, 1)).at(-1)).toEqual({
      season: AniListSeason.Winter,
      year: 1900,
    });
  });
});
