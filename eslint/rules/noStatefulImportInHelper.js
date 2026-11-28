import path from 'node:path';

const srcDir = path.resolve(import.meta.dirname, '../../src');

/** The path of a file below `src`, with forward slashes. It starts with `..` when the file is outside `src`. */
const srcPath = (file) => path.relative(srcDir, file).split(path.sep).join('/');

/**
 * A helper in a component or page folder stays a pure function, like the helpers in `src/utils`. It may not import
 * components, composables or stores, nor the layers that `eslint.config.js` passes as `layers`. That holds by
 * relative path too: a relative import that leaves the helper's own folder for another component or page folder
 * counts like its `@/` form. Type imports are fine, because they disappear from the build. `allowed` is a regular
 * expression of specifiers a file may import anyway, such as the `use<X>Options` composables of filter definitions.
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

      // A relative import that stays in the helper's folder reaches only its own private files.
      let layerPath = null;
      if (specifier.startsWith('@/')) {
        layerPath = specifier.slice(2);
      } else if (specifier.startsWith('.')) {
        const target = path.resolve(helperFolder, specifier);
        const isInsideFolder = target.startsWith(`${helperFolder}${path.sep}`);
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
