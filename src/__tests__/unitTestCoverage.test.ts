import ts from 'typescript';
import { describe, expect, it } from 'vitest';

/**
 * Files that need no test of their own, by name: composables and stores (`use*`, tests are opt-in), barrels,
 * props types, injection keys and helpers (`*Key`, `inject*`), and form rules (`*Rules`, short lists of rule calls).
 */
const SKIPPED_FILE_NAME = /\/(?:use[A-Z]\w*|index|\w+Props|\w+Key|inject[A-Z]\w*|\w+Rules)\.ts$/;

/** The source of every module, keyed by its `/src/...` path. Files that need no test are left out. */
const sources = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>(['/src/**/*.ts', '!**/__tests__/**', '!**/*.d.ts'], {
      query: '?raw',
      import: 'default',
      eager: true,
    }),
  ).filter(([path]) => !SKIPPED_FILE_NAME.test(path)),
);

/** Every test. Only the paths are used, so the modules are never loaded. */
const testPaths = new Set<string>(Object.keys(import.meta.glob(['/src/**/__tests__/*.test.ts'])));

/**
 * Tells whether a node or anything below it is a function, method or accessor.
 * @param node - The node to search.
 * @returns Whether a function-like node was found.
 */
const containsFunction = (node: ts.Node): boolean => {
  // Type annotations hold no code; a function type in one (`Record<K, () => void>`) is not a function to test
  if (ts.isTypeNode(node)) {
    return false;
  }

  // forEachChild stops at, and returns, the first truthy result
  return ts.isFunctionLike(node) || ts.forEachChild(node, (child) => containsFunction(child) || undefined) === true;
};

/**
 * Tells whether a module holds code worth testing: a function anywhere in its value statements. Type aliases and
 * interfaces are skipped, so function types in them don't count, and neither do constant tables.
 * @param path - The module's path, used as its file name.
 * @param source - The module's source.
 * @returns Whether the module declares a function.
 */
const hasFunction = (path: string, source: string): boolean => {
  const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest);

  return file.statements
    .filter((statement) => !ts.isTypeAliasDeclaration(statement) && !ts.isInterfaceDeclaration(statement))
    .some((statement) => containsFunction(statement));
};

/**
 * Names the test a module needs: `__tests__/<name>.test.ts` next to it.
 * @param path - The module's `/src/...` path.
 * @returns The test's path.
 */
const getTestPath = (path: string): string => path.replace(/\/([^/]+)\.ts$/, '/__tests__/$1.test.ts');

describe('unit test coverage', () => {
  it('has a test for every file that declares a function', () => {
    const untested = Object.entries(sources)
      .filter(([path, source]) => hasFunction(path, source) && !testPaths.has(getTestPath(path)))
      .map(([path]) => path)
      .toSorted();

    expect(untested).toEqual([]);
  });
});
