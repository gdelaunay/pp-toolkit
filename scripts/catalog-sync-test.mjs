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
  if (Object.keys(controls).length < 100) throw new Error(`catalogue suspect : ${Object.keys(controls).length} contrôles`);
});

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
