import { describe, expect, it } from 'vitest';
import { getAniListDiscoverDetails } from '../getAniListDiscoverDetails';
import { ANILIST_ANIME_DETAILS } from './aniListAnimeDetailsFixture';

describe('getAniListDiscoverDetails', () => {
  it('uses the banner, links AniList and MyAnimeList, and lists the related and recommended anime', () => {
    const details = getAniListDiscoverDetails(ANILIST_ANIME_DETAILS);

    expect(details.show.key).toBe('anilist-16498');
    expect(details.bannerUrl).toBe('https://s4.anilist.co/banner.jpg');
    expect(details.links).toEqual([
      { siteName: 'AniList', url: 'https://anilist.co/anime/16498' },
      { siteName: 'MyAnimeList', url: 'https://myanimelist.net/anime/16498' },
    ]);
    expect(details.relatedGroups.map((group) => group.titleKey)).toEqual([
      'discover.related.related',
      'discover.related.recommended',
    ]);
    expect(details.relatedGroups[0]?.shows[0]?.relationKey).toBe('discover.anilist.relations.sequel');
    expect(details.relatedGroups[1]?.shows[0]?.show.showId).toBe(40);
  });

  it('falls back to the cover, and leaves out a missing MyAnimeList page and empty groups', () => {
    const details = getAniListDiscoverDetails({
      ...ANILIST_ANIME_DETAILS,
      banner_url: null,
      mal_id: null,
      relations: [],
    });

    expect(details.bannerUrl).toBe('https://s4.anilist.co/cover.jpg');
    expect(details.links.map((link) => link.siteName)).toEqual(['AniList']);
    expect(details.relatedGroups.map((group) => group.titleKey)).toEqual(['discover.related.recommended']);
  });

  it('shows no relation for a relation the app does not know', () => {
    const relation = { ...ANILIST_ANIME_DETAILS.relations[0]!, relation_type: null };
    const details = getAniListDiscoverDetails({ ...ANILIST_ANIME_DETAILS, relations: [relation] });

    expect(details.relatedGroups[0]?.shows[0]?.relationKey).toBeUndefined();
  });
});
