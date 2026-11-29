/**
 * Writes `crossDomainUses.json`: which feature uses a feature of another domain. With `--check`, it writes nothing and
 * fails when the file is out of date, so a new cross-domain use shows in the diff.
 *
 * Node runs this file without a build step, so its imports name the `.ts` extension.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { format, resolveConfig } from 'prettier';

import { createImportGraph } from './import-graph/createImportGraph.ts';
import { getCrossDomainUses } from './import-graph/getCrossDomainUses.ts';
import { readSources } from './import-graph/readSources.ts';

/** The file that lists the uses, in the repo root. */
const usesFile = path.resolve(import.meta.dirname, '../crossDomainUses.json');

// Format the list as Prettier does, so `npm run check:format` accepts the written file.
const uses = getCrossDomainUses(createImportGraph(readSources()));
const formattedUses = await format(JSON.stringify(uses), { ...(await resolveConfig(usesFile)), filepath: usesFile });

if (!process.argv.includes('--check')) {
  writeFileSync(usesFile, formattedUses);
} else if (!existsSync(usesFile) || readFileSync(usesFile, 'utf8') !== formattedUses) {
  console.error('crossDomainUses.json is out of date. Run npm run fix:usage.');
  process.exitCode = 1;
}
