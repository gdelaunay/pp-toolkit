// Test hors ligne de variables-schema : YAML valide → rien, nom de variable en double signalé.
// node validators/variables-schema/test.mjs
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deepStrictEqual } from 'node:assert';
import validator from './index.mjs';

const root = mkdtempSync(join(tmpdir(), 'pp-vars-'));
const file = join(root, 'variables.yaml');
const project = { paths: { variables: file } };
const run = (content) => {
  writeFileSync(file, content);
  return validator.run([file], { project }).map((d) => `${d.severity} ${d.rule} ${d.message}`);
};

let failures = 0;
const check = (label, fn) => {
  try { fn(); console.log(`ok    ${label}`); }
  catch (e) { failures++; console.log(`ÉCHEC ${label} : ${e.message}`); }
};

check('YAML valide : aucun diagnostic', () => deepStrictEqual(
  run('EnvironmentVariables:\n  - { Name: UrlApi, Type: String, Value: https://x }\n  - { Name: Actif, Type: Boolean, Value: true }\n'), []));

check('variable en double (casse ignorée)', () => deepStrictEqual(
  run('EnvironmentVariables:\n  - { Name: UrlApi, Type: String }\n  - { Name: urlapi, Type: Number }\n'),
  ["error model variable 'urlapi' en double (voir la n° 1)"]));

check('type et valeur incohérents : schéma', () => {
  const d = run('EnvironmentVariables:\n  - { Name: Actif, Type: Boolean, Value: pasUnBooleen }\n');
  deepStrictEqual(d.filter((x) => x.startsWith('error schema')).length >= 1, true);
});

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
