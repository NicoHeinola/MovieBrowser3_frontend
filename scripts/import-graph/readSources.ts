import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';

/** The source of each module, keyed by its `/src/...` path. */
export type Sources = Record<string, string>;

/** The sources of the app and of its tests. */
export interface AppSources {
  /** Every module of the app. Tests and type declarations don't count, because they don't use the app's code. */
  app: Sources;
  /** Every test. */
  tests: Sources;
}

/** The root folder of the repo. */
const rootDir = path.resolve(import.meta.dirname, '../..');

/**
 * Reads the files below the repo root that match some globs.
 * @param patterns - The globs of the files to read.
 * @param exclude - The globs of the files to skip.
 * @returns The source of each file, keyed by its `/src/...` path.
 */
const readFiles = (patterns: string[], exclude: string[]): Sources =>
  Object.fromEntries(
    globSync(patterns, { cwd: rootDir, exclude })
      .toSorted()
      .map((file) => [`/${file}`, readFileSync(path.join(rootDir, file), 'utf8')]),
  );

/**
 * Reads the sources of the app and of its tests from `src`.
 * @returns The sources.
 */
export const readSources = (): AppSources => ({
  app: readFiles(['src/**/*.ts', 'src/**/*.vue'], ['**/__tests__/**', '**/*.d.ts']),
  tests: readFiles(['src/**/__tests__/**/*.ts'], []),
});
