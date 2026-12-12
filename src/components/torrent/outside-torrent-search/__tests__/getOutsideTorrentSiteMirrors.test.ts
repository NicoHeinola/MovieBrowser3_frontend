import { describe, expect, it } from 'vitest';

import { getOutsideTorrentSiteMirrors } from '../getOutsideTorrentSiteMirrors';

describe('getOutsideTorrentSiteMirrors', () => {
  it.each(['VITE_NYAA_MIRRORS', 'VITE_1337X_MIRRORS'])(
    'lists unique https mirrors whose url matches their host, from %s',
    (envKey) => {
      const mirrors = getOutsideTorrentSiteMirrors(envKey);

      expect(mirrors.length).toBeGreaterThan(0);
      expect(new Set(mirrors.map((mirror) => mirror.host)).size).toBe(mirrors.length);

      for (const mirror of mirrors) {
        expect(mirror.url).toBe(`https://${mirror.host}`);
      }
    },
  );

  it('fails for a missing key', () => {
    expect(() => getOutsideTorrentSiteMirrors('VITE_MISSING_MIRRORS')).toThrow('Missing environment variable');
  });
});
