// Test de fumée hors ligne : le schéma officiel pa.yaml accepte les apps de test du moteur
// (engine/fx/fixtures/apps) — et les verrouille : une source qui casse le schéma échoue ici.
// node validators/pa-yaml-schema/test.mjs
import { join } from 'node:path';
import { deepStrictEqual } from 'node:assert';
import { walk } from '../../core/fs.mjs';
import validator from './index.mjs';

const files = walk(join(import.meta.dirname, '../../engine/fx/fixtures/apps')).filter(validator.match);

let failures = 0;
const check = (label, fn) => {
  try { fn(); console.log(`ok    ${label}`); }
  catch (e) { failures++; console.log(`ÉCHEC ${label} : ${e.message}`); }
};

check(`${files.length} sources canvas conformes au schéma officiel`, () =>
  deepStrictEqual(validator.run(files), []));

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
