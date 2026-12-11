import { describe, expect, it } from 'vitest';
import { CinemetaType } from '@/enums/discover/CinemetaType';
import { CinemetaCatalog } from '../CinemetaCatalog';
import { getCinemetaMetaQuery } from '../getCinemetaMetaQuery';

describe('getCinemetaMetaQuery', () => {
  it('sends the sort as the catalog, with the type, genre and page', () => {
    const query = { sort: CinemetaCatalog.ImdbRating, filter: { genre: 'Drama' }, page: { number: 2, size: 50 } };

    expect(getCinemetaMetaQuery(query, CinemetaType.Movie)).toEqual({
      filter: { genre: 'Drama', type: 'movie', catalog: 'imdb_rating' },
      page: { number: 2, size: 50 },
    });
  });

  it('searches the top catalog, whatever the sort', () => {
    const query = { sort: CinemetaCatalog.Year, filter: { search: 'breaking', genre: 'Crime' }, page: { number: 1 } };

    expect(getCinemetaMetaQuery(query, CinemetaType.Series).filter).toEqual({
      search: 'breaking',
      genre: 'Crime',
      type: 'series',
      catalog: 'top',
    });
  });

  it('leaves the genre out of the year catalog, which takes none', () => {
    const query = { sort: CinemetaCatalog.Year, filter: { genre: 'Drama' }, page: { number: 1 } };

    expect(getCinemetaMetaQuery(query, CinemetaType.Series).filter).toEqual({ type: 'series', catalog: 'year' });
  });
});
