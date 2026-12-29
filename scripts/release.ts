/**
 * Writes release/soc-triage-console-<version>.zip with the source and documents.
 * "npm run release -- --draft" skips the check for unfinished documents and marks the file as a draft.
 */
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zipSync } from 'fflate';

const root = fileURLToPath(new URL('..', import.meta.url));
const CONTENTS = [
  '.env.static',
  '.gitignore',
  '.storybook',
  'CHANGELOG.md',
  'README.md',
  'design',
  'docs',
  'eslint.config.js',
  'examples',
  'index.html',
  'mock-api',
  'package-lock.json',
  'package.json',
  'playwright.config.ts',
  'public',
  'scripts',
  'shared',
  'src',
  'tests',
  'tsconfig.json',
  'vite.config.ts',
  'vitest.config.ts',
];
const UNFINISHED = '[TO FILL IN]';

const { name, version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
  name: string;
  version: string;
};
const isDraft = process.argv.includes('--draft');

function listFiles(path: string): string[] {
  if (statSync(join(root, path)).isFile()) return [path];
  return readdirSync(join(root, path)).flatMap((entry) => listFiles(`${path}/${entry}`));
}

const paths = CONTENTS.flatMap(listFiles);
const unfinished = paths.filter(
  (path) => path.endsWith('.md') && readFileSync(join(root, path), 'utf8').includes(UNFINISHED),
);
if (unfinished.length > 0 && !isDraft) {
  console.error(`No release was made. These documents still contain ${UNFINISHED}:\n  ${unfinished.join('\n  ')}`);
  process.exit(1);
}

const files = Object.fromEntries(
  paths.map((path) => [`${name}/${path}`, new Uint8Array(readFileSync(join(root, path)))]),
);
mkdirSync(join(root, 'release'), { recursive: true });
const output = `release/${name}-${version}${isDraft ? '-draft' : ''}.zip`;
writeFileSync(join(root, output), zipSync(files));
console.log(`Wrote ${output} with ${paths.length} files`);
