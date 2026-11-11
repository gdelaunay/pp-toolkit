// Test hors ligne de connections-schema : YAML valide → rien, nom de référence en double signalé.
// node validators/connections-schema/test.mjs
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deepStrictEqual } from 'node:assert';
import validator from './index.mjs';

const root = mkdtempSync(join(tmpdir(), 'pp-conn-'));
const file = join(root, 'connections.yaml');
const project = { paths: { connections: file } };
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
  run('ConnectionReferences:\n  - { Name: Outlook, Connector: shared_office365 }\n  - { Name: SharePoint, Connector: shared_sharepointonline }\n'), []));

check('référence en double (casse ignorée)', () => deepStrictEqual(
  run('ConnectionReferences:\n  - { Name: Outlook, Connector: shared_office365 }\n  - { Name: outlook, Connector: shared_bing }\n'),
  ["error model référence 'outlook' en double (voir la n° 1)"]));

check('hors connections.yaml : ignoré', () => {
  const other = join(root, 'autre.yaml');
  writeFileSync(other, 'ConnectionReferences:\n  - { Name: X, Connector: y }\n');
  deepStrictEqual(validator.run([other], { project }).length, 0);
});

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
