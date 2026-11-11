// Test hors ligne de pa-qa : une source saine ne lève rien ; les pièges layout/accessibilité décidables sur le
// YAML (QAChecks.md) lèvent les avertissements attendus. node validators/pa-qa/test.mjs
import { join } from 'node:path';
import { deepStrictEqual } from 'node:assert';
import validator from './index.mjs';

const fix = (name) => [join(import.meta.dirname, 'fixtures', 'Src', `${name}.pa.yaml`)];

let failures = 0;
const check = (label, fn) => {
  try { fn(); console.log(`ok    ${label}`); }
  catch (e) { failures++; console.log(`ÉCHEC ${label} : ${e.message}`); }
};

check('source saine : aucun avertissement', () => deepStrictEqual(validator.run(fix('valide')), []));

check('layout et accessibilité : les trois règles se déclenchent', () => {
  const rules = validator.run(fix('qa')).map((d) => `${d.severity} ${d.rule}`).sort();
  deepStrictEqual(rules, [
    'warning QACHK-ACCESSIBLE-LABEL-MISSING',
    'warning QACHK-FIXED-LAYOUT-WIDTH',
    'warning QACHK-GALLERY-TEMPLATE-LAYOUT',
  ]);
});

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
