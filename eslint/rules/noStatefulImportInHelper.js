import fs from 'node:fs';
import path from 'node:path';

const srcDir = path.resolve(import.meta.dirname, '../../src');

/** The path of a file below `src`, with forward slashes. It starts with `..` when the file is outside `src`. */
const srcPath = (file) => path.relative(srcDir, file).split(path.sep).join('/');

/**
 * Finds the component or page folder a path belongs to: the nearest folder up from it that has an `index.ts` or its
 * primary component (`show-editor/ShowEditor.vue`), or the page folder `pages/<access>/<name>`. A part subfolder has
 * neither, so its files belong to the folder above.
 * @param {string} file - An absolute path below `src`, a file or a folder.
 * @returns {string | null} The folder's path below `src`, or null when the path is in neither.
 */
const getOwnerFolder = (file) => {
  const parts = srcPath(file).split('/');

  if (parts[0] === 'pages') {
    return parts.slice(0, 3).join('/');
  }

  for (let depth = parts.length; depth > 1; depth--) {
    const folder = parts.slice(0, depth).join('/');

    const name = (parts[depth - 1] ?? '')
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join('');

    if (
      fs.existsSync(path.join(srcDir, folder, 'index.ts')) ||
      fs.existsSync(path.join(srcDir, folder, `${name}.vue`))
    ) {
      return folder;
    }
  }

  return null;
};

/**
 * A helper in a component or page folder stays a pure function, like the helpers in `src/utils`. It may not import
 * components, composables or stores, nor the layers that `eslint.config.js` passes as `layers`. That holds by
 * relative path too: a relative import into another component or page folder counts like its `@/` form, while one
 * into the helper's own folder or its part subfolders is fine. Type imports are fine, because they disappear from the
 * build. `allowed` is a regular expression of specifiers a file may import anyway, such as the `use<X>Options`
 * composables of filter definitions.
 */
export const noStatefulImportInHelper = {
  meta: {
    type: 'problem',
    schema: [
      {
        type: 'object',
        properties: {
          layers: { type: 'array', items: { type: 'string' } },
          allowed: { type: 'string' },
        },
        required: ['layers'],
        additionalProperties: false,
      },
    ],
    messages: {
      statefulImport:
        'Helpers are pure functions and may not import {{what}}. Move the code that needs it into a composable.',
    },
  },
  create(context) {
    const [{ layers, allowed }] = context.options;
    const allowedPattern = allowed === undefined ? null : new RegExp(allowed);
    const helperFolder = path.dirname(context.filename);
    const helperOwner = getOwnerFolder(helperFolder);

    /**
     * Names what a helper may not import, or nothing when the import is fine.
     * @param {string} specifier - The import's specifier.
     * @returns {string | null} A short description of the import, or null.
     */
    const getStatefulImport = (specifier) => {
      const fileName = specifier.split('/').pop() ?? '';

      if (fileName.endsWith('.vue')) {
        return 'a component';
      }

      if (/^use[A-Z]/.test(fileName)) {
        return 'a composable or store';
      }

      // A relative import that stays in the helper's component or page folder, part subfolders included, reaches only
      // that folder's private files.
      let layerPath = null;
      if (specifier.startsWith('@/')) {
        layerPath = specifier.slice(2);
      } else if (specifier.startsWith('.')) {
        const target = path.resolve(helperFolder, specifier);
        const isInsideFolder = helperOwner !== null && getOwnerFolder(target) === helperOwner;
        layerPath = isInsideFolder ? null : srcPath(target);
      }

      const [layer] = layerPath?.split('/', 1) ?? [];

      return layer !== undefined && layers.includes(layer) ? `src/${layer}` : null;
    };

    const checkImportSource = (node) => {
      // Skip type-only imports and exports, which hold no code, and sources that are not plain strings.
      const source = node.source;
      if (source?.type !== 'Literal' || node.importKind === 'type' || node.exportKind === 'type') {
        return;
      }

      if (allowedPattern?.test(source.value)) {
        return;
      }

      const what = getStatefulImport(source.value);
      if (what !== null) {
        context.report({ node: source, messageId: 'statefulImport', data: { what } });
      }
    };

    return {
      ImportDeclaration: checkImportSource,
      ImportExpression: checkImportSource,
      ExportAllDeclaration: checkImportSource,
      ExportNamedDeclaration: checkImportSource,
    };
  },
};
