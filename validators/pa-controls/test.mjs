// Test hors ligne de pa-controls : une source canvas valide ne lève rien ; propriété/enfant/contrôle/variante
// inconnus lèvent les règles attendues. Catalogue : contentFiles du paquet (dist/) et copie app-screen, aucune connexion réseau.
// node validators/pa-controls/test.mjs
import { join } from 'node:path';
import { deepStrictEqual } from 'node:assert';
import validator from './index.mjs';

const fix = (name) => [join(import.meta.dirname, 'fixtures', 'Src', `${name}.pa.yaml`)];

let failures = 0;
const check = (label, fn) => {
  try { fn(); console.log(`ok    ${label}`); }
  catch (e) { failures++; console.log(`ÉCHEC ${label} : ${e.message}`); }
};

check('source valide : aucun diagnostic', () => deepStrictEqual(validator.run(fix('valide')), []));

check('propriété, imbrication, contrôle et variante inconnus', () => {
  const rules = validator.run(fix('erreurs')).map((d) => `${d.severity} ${d.rule}`).sort();
  deepStrictEqual(rules, ['error nesting', 'error property', 'error variant', 'warning control']);
});

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
