import { describe, expect, it } from 'vitest';
import { AniListSeason } from '../AniListSeason';
import { getAniListSeason } from '../getAniListSeason';

describe('getAniListSeason', () => {
  it.each([
    ['the first day of winter', new Date(2026, 0, 1), 0, AniListSeason.Winter, 2026],
    ['the last day of winter', new Date(2026, 2, 31), 0, AniListSeason.Winter, 2026],
    ['a day in fall', new Date(2026, 11, 11), 0, AniListSeason.Fall, 2026],
    ['the season after winter', new Date(2026, 2, 31), 1, AniListSeason.Spring, 2026],
    ['the season after fall, in the next year', new Date(2026, 11, 31), 1, AniListSeason.Winter, 2027],
    ['the season before winter, in the last year', new Date(2026, 0, 1), -1, AniListSeason.Fall, 2025],
    ['a season years back', new Date(2026, 11, 31), -9, AniListSeason.Summer, 2024],
  ])('finds %s', (_name, date, seasonsAhead, season, year) => {
    expect(getAniListSeason(date, seasonsAhead)).toEqual({ season, year });
  });
});
