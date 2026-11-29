import { describe, expect, it } from 'vitest';

/**
 * Every query key enum, keyed by its `/src/...` path. A key enum lives in a `<domain>QueryKey.ts` file, next to its
 * one owner or in its domain folder of `src/enums` when several owners use it.
 */
const keyModules = import.meta.glob<Record<string, unknown>>(['/src/**/*QueryKey.ts', '!**/__tests__/**'], {
  eager: true,
});

/** The source of every module, to find key enums in files the glob above would miss. */
const sources = import.meta.glob<string>(['/src/**/*.ts', '/src/**/*.vue', '!**/__tests__/**'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

describe('query keys', () => {
  it('keeps every query key enum in a file named after it', () => {
    const misplaced = Object.entries(sources)
      .filter(([path, source]) => /\bexport\s+enum\s+\w+QueryKey\b/.test(source) && !path.endsWith('QueryKey.ts'))
      .map(([path]) => `${path}: move the query key enum to a <domain>QueryKey.ts file of its own.`);

    expect(misplaced).toEqual([]);
  });

  it('gives every query key its own value across the app', () => {
    // Two keys with one value would share a cache entry, so one query would show the other's data.
    const pathsByValue = new Map<string, string[]>();

    for (const [path, module] of Object.entries(keyModules)) {
      for (const keyEnum of Object.values(module)) {
        for (const value of Object.values(keyEnum as Record<string, string>)) {
          pathsByValue.set(value, [...(pathsByValue.get(value) ?? []), path]);
        }
      }
    }

    const repeated = [...pathsByValue]
      .filter(([, valuePaths]) => valuePaths.length > 1)
      .map(([value, valuePaths]) => `'${value}' is in ${valuePaths.join(', ')}. Give each key its own value.`);

    expect(Object.keys(keyModules).length).toBeGreaterThan(0);
    expect(repeated).toEqual([]);
  });
});
