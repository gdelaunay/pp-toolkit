// Garde-fou : reference/controls/ doit rester la copie du catalogue embarqué dans le paquet Pp.Canvas épinglé
// (la lib le produit, le toolkit le lit). Divergence : node scripts/sync-catalog.mjs.
// node scripts/catalog-sync-test.mjs
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { deepStrictEqual } from 'node:assert';
import { dumpCatalog } from '../engine/fx/index.mjs';

const dir = join(import.meta.dirname, '..', 'reference', 'controls');
const embedded = dumpCatalog();
let failures = 0;
for (const [name, text] of [['controls.json', embedded.controls], ['app-screen.json', embedded.appScreen]]) {
  try {
    deepStrictEqual(JSON.parse(readFileSync(join(dir, name), 'utf8')), JSON.parse(text));
    console.log(`ok    ${name} conforme au paquet`);
  } catch {
    failures++;
    console.log(`ÉCHEC ${name} : la copie diverge du catalogue embarqué — node scripts/sync-catalog.mjs`);
  }
}
process.exitCode = failures ? 1 : 0;
