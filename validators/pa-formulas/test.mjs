// Test de non-régression de pa-formulas sur l'app fixtures/apps/Test : chaque ligne marquée « attendu » doit porter
// au moins une erreur, les autres aucune. node validators/pa-formulas/test.mjs [-v]
import { readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { walk } from '../../core/fs.mjs';
import validator from './index.mjs';

const root = join(import.meta.dirname, 'fixtures');
const files = walk(join(root, 'apps', 'Test', 'Src')).filter(validator.match);
const diagnostics = validator.run(files);
const verbose = process.argv.includes('-v');

let failures = 0;
for (const file of files) {
  const lines = readFileSync(file, 'utf8').split('\n');
  const found = Map.groupBy(diagnostics.filter((d) => d.file === file), (d) => d.line);
  lines.forEach((text, i) => {
    const line = i + 1;
    const expected = /\battendu\b/.test(text);
    const got = found.get(line) ?? [];
    const where = `${relative(root, file)}:${line}`;
    if (expected && !got.length) {
      failures++;
      console.log(`MANQUE   ${where}  ${text.trim()}`);
    } else if (!expected && got.length) {
      failures++;
      for (const d of got) console.log(`EN TROP  ${where}:${d.col}  ${d.message} [${d.rule}]`);
    } else if (verbose) {
      for (const d of got) console.log(`ok       ${where}:${d.col}  ${d.message} [${d.rule}]`);
    }
  });
}
for (const d of diagnostics.filter((x) => !files.includes(x.file))) console.log(`HORS     ${d.file}: ${d.message}`);
console.log(failures ? `${failures} écart(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
