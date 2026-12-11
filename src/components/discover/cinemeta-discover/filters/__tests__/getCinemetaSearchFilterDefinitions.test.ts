import { describe, expect, it } from 'vitest';
import { SearchFilterType } from '@/enums/common/search/SearchFilterType';
import { CinemetaType } from '@/enums/discover/CinemetaType';
import { CINEMETA_ALL_GENRES } from '../cinemetaAllGenres';
import { getCinemetaSearchFilterDefinitions } from '../getCinemetaSearchFilterDefinitions';

describe('getCinemetaSearchFilterDefinitions', () => {
  it('has one genre filter, which sends one genre and filters nothing with every genre', () => {
    const [genre, ...others] = getCinemetaSearchFilterDefinitions(CinemetaType.Series);

    expect(others).toEqual([]);
    expect(genre).toMatchObject({
      key: 'genre',
      type: SearchFilterType.Choice,
      param: 'genre',
      api: 'genre',
      emptyValue: CINEMETA_ALL_GENRES,
    });
  });
});
