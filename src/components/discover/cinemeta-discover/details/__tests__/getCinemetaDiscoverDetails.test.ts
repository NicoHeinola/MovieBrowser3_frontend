import { describe, expect, it } from 'vitest';
import { getCinemetaDiscoverDetails } from '../getCinemetaDiscoverDetails';
import { CINEMETA_META_DETAILS } from './cinemetaMetaDetailsFixture';

describe('getCinemetaDiscoverDetails', () => {
  it('uses the background, lists the credits it has, links IMDb and lists titles like it', () => {
    const details = getCinemetaDiscoverDetails(CINEMETA_META_DETAILS);

    expect(details.show.key).toBe('cinemeta-tt0903747');
    expect(details.bannerUrl).toBe('https://images.metahub.space/background.jpg');
    // No directors are known, so their line is left out
    expect(details.credits).toEqual([
      { labelKey: 'discover.credits.cast', names: ['Bryan Cranston', 'Aaron Paul'] },
      { labelKey: 'discover.credits.writers', names: ['Vince Gilligan'] },
    ]);
    expect(details.links).toEqual([{ siteName: 'IMDb', url: 'https://www.imdb.com/title/tt0903747/' }]);
    expect(details.relatedGroups).toEqual([
      { titleKey: 'discover.related.moreLikeThis', shows: [{ show: expect.objectContaining({ name: 'Ozark' }) }] },
    ]);
  });

  it('falls back to the poster, and has no group without titles like it', () => {
    const details = getCinemetaDiscoverDetails({ ...CINEMETA_META_DETAILS, background_url: null, related: [] });

    expect(details.bannerUrl).toBe('https://images.metahub.space/poster.jpg');
    expect(details.relatedGroups).toEqual([]);
  });
});
