// Garde-fou du catalogue : app-screen.json (seule copie locale, ressource embarquée sans voie fichier) doit rester
// conforme au paquet Pp.Canvas épinglé ; controls.json est lu depuis les contentFiles copiés dans dist/ — vérifié
// présent et exploitable. Divergence : node scripts/sync-catalog.mjs.
// node scripts/catalog-sync-test.mjs
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { deepStrictEqual } from 'node:assert';
import { catalogPath, dumpCatalog } from '../engine/fx/index.mjs';

const embedded = dumpCatalog();
let failures = 0;
const check = (label, fn) => {
  try { fn(); console.log(`ok    ${label}`); }
  catch (e) { failures++; console.log(`ÉCHEC ${label} : ${e.message.split('\n')[0]}`); }
};

check('app-screen.json conforme au paquet embarqué', () =>
  deepStrictEqual(JSON.parse(readFileSync(join(import.meta.dirname, '..', 'reference', 'controls', 'app-screen.json'), 'utf8')), JSON.parse(embedded.appScreen)));
check('controls.json livré par le paquet (contentFiles)', () => {
  const controls = JSON.parse(readFileSync(catalogPath('controls.json'), 'utf8'));
  // 118 contrôles dans le paquet épinglé : un bump qui change le catalogue doit être un choix, pas une dérive
  if (Object.keys(controls).length !== 118) throw new Error(`catalogue inattendu : ${Object.keys(controls).length} contrôles (118 dans Pp.Canvas 0.1.3) → npm run build:engine puis node scripts/sync-catalog.mjs`);
});

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
