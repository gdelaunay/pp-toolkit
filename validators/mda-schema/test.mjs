// Test hors ligne de mda-schema : YAML valide → rien, UniqueName en double et schéma signalés.
// node validators/mda-schema/test.mjs
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deepStrictEqual } from 'node:assert';
import validator from './index.mjs';

const root = mkdtempSync(join(tmpdir(), 'pp-mda-'));
const dir = join(root, 'mda');
mkdirSync(dir);
const run = (name, content) => {
  const file = join(dir, name);
  writeFileSync(file, content);
  return validator.run([file]).map((d) => `${d.severity} ${d.rule} ${d.message}`);
};

let failures = 0;
const check = (label, fn) => {
  try { fn(); console.log(`ok    ${label}`); }
  catch (e) { failures++; console.log(`ÉCHEC ${label} : ${e.message}`); }
};

const VALIDE = 'Name: Mon App\nUniqueName: MonApp\nNavigation:\n  - { Group: General, Tables: [Projet] }\n';
check('YAML valide : aucun diagnostic', () => deepStrictEqual(run('a.yaml', VALIDE), []));

check('doublon entre fichiers : UniqueName en minuscules ignoré', () => {
  const a = join(dir, 'a.yaml');
  const b = join(dir, 'b.yaml');
  writeFileSync(a, VALIDE);
  writeFileSync(b, 'Name: Autre\nUniqueName: monapp\nNavigation:\n  - { Group: G, Tables: [Client] }\n');
  const d = validator.run([a, b]).map((x) => `${x.severity} ${x.rule} ${x.message}`);
  deepStrictEqual(d, [`error model App 'monapp' déjà décrite dans ${a}`]);
});

check('schéma : Navigation manquante, préfixe interdit dans UniqueName', () => {
  const d = run('c.yaml', 'Name: X\nUniqueName: pptst_MonApp\n');
  deepStrictEqual(d.some((x) => x.startsWith('error schema')), true);
});

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
