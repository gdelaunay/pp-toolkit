// reference/controls/app-screen.json : recopie de la ressource embarquée dans le Pp.Canvas épinglé (voie .NET).
// controls.json n'a plus de copie : le paquet le livre en contentFiles, copiés dans engine/fx/dist à la compilation.
// Le garde-fou scripts/catalog-sync-test.mjs vérifie app-screen ; après une montée de version : node scripts/sync-catalog.mjs.
// node scripts/sync-catalog.mjs
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { dumpCatalog } from '../engine/fx/index.mjs';

const dir = join(import.meta.dirname, '..', 'reference', 'controls');
writeFileSync(join(dir, 'app-screen.json'), dumpCatalog().appScreen);
console.log('reference/controls/app-screen.json synchronisé depuis le catalogue embarqué dans Pp.Canvas.');
