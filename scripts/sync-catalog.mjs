// reference/controls/ : recopie du catalogue embarqué dans le paquet Pp.Canvas épinglé (moteur compilé requis, pas de réseau).
// À lancer après une montée de version de la lib ; le test scripts/catalog-sync-test.mjs vérifie que la copie suit.
// node scripts/sync-catalog.mjs
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { dumpCatalog } from '../engine/fx/index.mjs';

const dir = join(import.meta.dirname, '..', 'reference', 'controls');
const { controls, appScreen } = dumpCatalog();
writeFileSync(join(dir, 'controls.json'), controls);
writeFileSync(join(dir, 'app-screen.json'), appScreen);
console.log('reference/controls/ synchronisé depuis le catalogue embarqué dans Pp.Canvas.');
