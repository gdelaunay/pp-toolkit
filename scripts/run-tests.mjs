// Lanceur des tests du toolkit : découvre les programmes de test (scripts/, validators/*/test.mjs,
// engine/fx/), les exécute et affiche un bilan. Sort en code 1 au premier échec constaté.
// Les tests « en ligne » (qui appellent l'environnement, signalés par leur en-tête) sont ignorés par
// défaut ; --online les joue. node scripts/run-tests.mjs [--online]  (ou npm test / npm run test:online)
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = join(import.meta.dirname, '..');
const online = process.argv.includes('--online');

// Découverte : scripts/*-test.mjs et *-roundtrip.mjs, validators/*/test.mjs, engine/fx/*-test.mjs
function discover() {
  const files = [];
  const scripts = join(root, 'scripts');
  for (const f of readdirSync(scripts)) {
    if (f !== 'run-tests.mjs' && /(-test|-roundtrip)\.mjs$/.test(f)) files.push(join(scripts, f));
  }
  const validators = join(root, 'validators');
  for (const d of readdirSync(validators)) {
    const t = join(validators, d, 'test.mjs');
    if (existsSync(t)) files.push(t);
  }
  const engine = join(root, 'engine', 'fx');
  for (const f of readdirSync(engine)) if (/-test\.mjs$/.test(f)) files.push(join(engine, f));
  return files.sort();
}

// En-tête « … (en ligne, …) » : test qui appelle l'environnement. « hors ligne » ne compte pas.
const isOnline = (file) => {
  const head = readFileSync(file, 'utf8').split('\n')[0];
  return /en ligne/.test(head) && !/hors ligne/.test(head);
};

const results = [];
let failed = 0;
let skipped = 0;
for (const file of discover()) {
  const label = relative(root, file).replace(/\\/g, '/');
  if (isOnline(file) && !online) {
    skipped++;
    results.push({ status: 'ignoré', label, detail: 'en ligne (--online pour le jouer)' });
    continue;
  }
  const r = spawnSync(process.execPath, [file], { cwd: root, encoding: 'utf8' });
  const ok = r.status === 0;
  if (!ok) failed++;
  const detail = ok ? '' : (r.stderr || r.stdout || '').trim().split('\n').filter(Boolean).slice(-3).join(' | ');
  results.push({ status: ok ? 'ok' : 'ÉCHEC', label, detail });
}

const width = Math.max(...results.map((r) => r.label.length));
for (const { status, label, detail } of results) {
  console.log(`${status.padEnd(7)} ${label.padEnd(width)}${detail ? `  — ${detail}` : ''}`);
}
const passed = results.length - failed - skipped;
console.log(`\n${passed} réussi(s), ${failed} échec(s), ${skipped} ignoré(s).`);
process.exitCode = failed ? 1 : 0;
