import { describe, expect, it } from 'vitest';
import { AniListSeason } from '../AniListSeason';
import { aniListSeasonValue } from '../aniListSeasonValue';

describe('aniListSeasonValue', () => {
  it('writes a season as its year and name', () => {
    expect(aniListSeasonValue.write(AniListSeason.Fall, 2025)).toBe('2025-fall');
  });

  it('reads back a season it wrote', () => {
    expect(aniListSeasonValue.read('2025-fall')).toEqual({ season: AniListSeason.Fall, year: 2025 });
  });

  it.each(['', 'this', 'fall-2025', '2025-autumn', '2025-fall-x', '1899-fall', '2101-winter', '2e3-fall'])(
    'reads no season from "%s"',
    (value) => {
      expect(aniListSeasonValue.read(value)).toBeNull();
    },
  );
});
