import { build } from 'esbuild';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const options = { bundle: true, logLevel: 'info' };
await build({ ...options, entryPoints: ['src/extension.ts'], platform: 'node', format: 'cjs',
  target: 'node20', external: ['vscode'], outfile: 'dist/extension.cjs' });
const result = await build({ ...options, entryPoints: ['src/preview.ts', 'src/renderer.ts'],
  platform: 'browser', format: 'iife', target: 'chrome128', minify: true,
  legalComments: 'eof', metafile: true, outdir: 'dist' });

// Collect notices only from packages that contributed code to the preview bundle.
const roots = new Set();
for (const file of Object.keys(result.metafile.inputs)) {
  const match = file.match(/^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//);
  if (match) roots.add(match[1]);
}
const notices = [];
for (const root of [...roots].sort()) {
  const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
  notices.push(`# ${pkg.name} ${pkg.version} (${pkg.license})`);
  for (const file of (await readdir(root, { withFileTypes: true }))) {
    if (file.isFile() && /^(licen[cs]e|copying|notice)([.-]|$)/i.test(file.name)) {
      notices.push(await readFile(path.join(root, file.name), 'utf8'));
    }
  }
}
await writeFile('dist/THIRD_PARTY_NOTICES.txt', notices.join('\n\n'));
