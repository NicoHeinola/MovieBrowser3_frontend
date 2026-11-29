import type { AppSources, Sources } from './readSources.ts';
import { COMPONENT_FOLDERS } from './componentFolders.ts';

/** One import of a module in `src`. */
export interface Import {
  /** The importing module. */
  from: string;
  /** The imported module. */
  target: string;
  /** The imported names: `default` for a default import, `*` for a namespace or lazy import. */
  names: string[];
  /** Whether the import takes types only, which hold no code and load nothing. */
  isTypeOnly: boolean;
}

/** The modules of `src` and the imports between them. */
export interface ImportGraph {
  /** The source of every module of the app. */
  sources: Sources;
  /** The path of every module of the app. */
  paths: Set<string>;
  /** Every import that the app makes. */
  appImports: Import[];
  /** Every import that a test makes. */
  testImports: Import[];
  /**
   * Finds the unit a module belongs to: its component namespace or page folder, or the module itself.
   * @param path - The module's `/src/...` path.
   * @returns The namespace folder, the page folder, or the path.
   */
  getUnit: (path: string) => string;
  /**
   * Tells whether a unit is a component namespace.
   * @param unit - A unit from `getUnit`.
   * @returns Whether it is a namespace below `src/components`.
   */
  isNamespace: (unit: string) => boolean;
  /**
   * Tells whether a path is in a feature: a component namespace of a domain. `common` is generic, and `app` frames the
   * pages and mounts features, so neither counts.
   * @param path - A unit or a `/src/...` path.
   * @returns Whether it is in a feature namespace.
   */
  isFeature: (path: string) => boolean;
  /**
   * Finds the module an import points at.
   * @param from - The importing module's path.
   * @param specifier - The import's specifier.
   * @returns The module's path, or `null` for packages and files outside `src`.
   */
  resolveImport: (from: string, specifier: string) => string | null;
}

/**
 * Names the folder of a path.
 * @param path - A `/src/...` path.
 * @returns The path without its last part.
 */
const getFolder = (path: string): string => path.slice(0, path.lastIndexOf('/'));

/**
 * Reads the names an import clause takes, such as `{ a, type B as C }` or `D`.
 * @param clause - The text between `import` and `from`.
 * @returns The imported names, as the target exports them.
 */
const getImportedNames = (clause: string): string[] => {
  const braces = /\{([^}]*)\}/.exec(clause);
  const names =
    braces?.[1]
      ?.split(',')
      .map((part) => part.trim().replace(/^type\s+/, ''))
      .filter((part) => part !== '')
      .map((part) => part.split(/\s+as\s+/, 1)[0] ?? part) ?? [];

  // `* as x` takes every export. A name in front of the braces or alone is the default export.
  if (clause.includes('*')) {
    names.push('*');
  } else if (/^\s*(?:type\s+)?[\w$]+\s*(?:,|$)/.test(clause)) {
    names.push('default');
  }

  return names;
};

/**
 * Tells whether an import clause takes types only: `type { A }`, or `{ type A, type B }`.
 * @param clause - The text between `import` and `from`, empty for a lazy import.
 * @returns Whether the clause takes types only.
 */
const isTypeOnlyClause = (clause: string): boolean => {
  if (/^\s*type\s/.test(clause)) {
    return true;
  }

  const braces = /^\s*\{([^}]*)\}\s*$/.exec(clause);
  const parts =
    braces?.[1]
      ?.split(',')
      .map((part) => part.trim())
      .filter((part) => part !== '') ?? [];

  return parts.length > 0 && parts.every((part) => part.startsWith('type '));
};

/**
 * Builds the import graph of the app and its tests.
 * @param sources - The sources of the app and of its tests.
 * @returns The graph.
 */
export const createImportGraph = ({ app, tests }: AppSources): ImportGraph => {
  const paths = new Set<string>(Object.keys(app));

  // Every folder that holds a module itself, not only in subfolders.
  const folders = new Set<string>([...paths].map((path) => getFolder(path)));

  const getUnit = (path: string): string => {
    // A namespace is the first folder below `components` that holds modules itself. Domain folders hold only folders.
    if (path.startsWith(COMPONENT_FOLDERS.root)) {
      const parts = path.slice(COMPONENT_FOLDERS.root.length).split('/');

      for (let depth = 1; depth < parts.length; depth++) {
        const folder = COMPONENT_FOLDERS.root + parts.slice(0, depth).join('/');

        if (folders.has(folder)) {
          return folder;
        }
      }
    }

    // Pages live at `/src/pages/<access>/<name>/`.
    if (path.startsWith('/src/pages/')) {
      return path.split('/').slice(0, 5).join('/');
    }

    return path;
  };

  const isNamespace = (unit: string): boolean => unit.startsWith(COMPONENT_FOLDERS.root) && !paths.has(unit);

  const isFeature = (path: string): boolean =>
    isNamespace(path) && !path.startsWith(COMPONENT_FOLDERS.common) && !path.startsWith(COMPONENT_FOLDERS.app);

  const resolveImport = (from: string, specifier: string): string | null => {
    let base: string;

    if (specifier.startsWith('@/')) {
      base = `/src/${specifier.slice(2)}`;
    } else if (specifier.startsWith('.')) {
      // Walk `.` and `..` parts from the importing module's folder.
      const parts = getFolder(from).split('/');

      for (const part of specifier.split('/')) {
        if (part === '..') {
          parts.pop();
        } else if (part !== '.') {
          parts.push(part);
        }
      }

      base = parts.join('/');
    } else {
      return null;
    }

    return [base, `${base}.ts`, `${base}.vue`, `${base}/index.ts`].find((candidate) => paths.has(candidate)) ?? null;
  };

  /**
   * Finds every import of a module in `src`: `import … from`, `export … from` and lazy `import('…')`.
   * @param from - The importing module's path.
   * @param source - Its source.
   * @returns The imports.
   */
  const getImports = (from: string, source: string): Import[] =>
    [...source.matchAll(/\b(?:import|export)\s([^;]*?)\bfrom\s*['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)/g)]
      .map((match) => ({
        from,
        target: resolveImport(from, match[2] ?? match[3] ?? ''),
        // A lazy import has no clause and takes the whole module.
        names: match[3] === undefined ? getImportedNames(match[1] ?? '') : ['*'],
        isTypeOnly: isTypeOnlyClause(match[1] ?? ''),
      }))
      .filter((found): found is Import => found.target !== null);

  return {
    sources: app,
    paths,
    appImports: Object.entries(app).flatMap(([path, source]) => getImports(path, source)),
    testImports: Object.entries(tests).flatMap(([path, source]) => getImports(path, source)),
    getUnit,
    isNamespace,
    isFeature,
    resolveImport,
  };
};
