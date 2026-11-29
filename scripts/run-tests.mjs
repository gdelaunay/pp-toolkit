// Lanceur des tests du toolkit : découvre les programmes de test (scripts/, validators/*/test.mjs,
// engine/fx/), les exécute et affiche un bilan. Sort en code 1 au premier échec constaté.
// Les tests « en ligne » (qui appellent l'environnement : fichiers *-online-test.mjs) sont ignorés par
// défaut ; --online les joue. node scripts/run-tests.mjs [--online]  (ou npm test / npm run test:online)
// Hors ligne ne veut pas dire local : la suite dépend du feed Forgejo — restauration NuGet du moteur et
// corpus Pp.Canvas.Fixtures (téléchargé une fois par version, en cache ; PP_FIXTURES_CACHE pour la cible).
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = join(import.meta.dirname, '..');
const online = process.argv.includes('--online');
// Délai maximal par test, en secondes : un test bloqué (moteur, invite) ne fige pas toute la suite
const timeout = Number(process.env.PP_TEST_TIMEOUT) || 300;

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

const isOnline = (file) => file.endsWith('-online-test.mjs');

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
  // Entrée standard fermée : un test qui poserait une question échoue au lieu d'attendre
  const r = spawnSync(process.execPath, [file], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: timeout * 1000, env: { ...process.env, PP_LANG: 'fr' } });
  const ok = r.status === 0;
  if (!ok) failed++;
  const output = (r.stderr || r.stdout || '').trim().split('\n').filter(Boolean).slice(-3).join(' | ');
  const detail = ok ? '' : r.error?.code === 'ETIMEDOUT' ? `arrêté après ${timeout} s (PP_TEST_TIMEOUT pour allonger)` : output;
  results.push({ status: ok ? 'ok' : 'ÉCHEC', label, detail });
}

const width = Math.max(...results.map((r) => r.label.length));
for (const { status, label, detail } of results) {
  console.log(`${status.padEnd(7)} ${label.padEnd(width)}${detail ? `  — ${detail}` : ''}`);
}
const passed = results.length - failed - skipped;
console.log(`\n${passed} réussi(s), ${failed} échec(s), ${skipped} ignoré(s).`);
process.exitCode = failed ? 1 : 0;
