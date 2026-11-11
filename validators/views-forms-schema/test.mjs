// Test hors ligne de views-forms-schema : un YAML valide ne produit rien ; doublons de table/vue/
// formulaire/onglet/section/champ signalés. node validators/views-forms-schema/test.mjs
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deepStrictEqual } from 'node:assert';
import validator from './index.mjs';

const root = mkdtempSync(join(tmpdir(), 'pp-views-'));
const run = (rel, content) => {
  const file = join(root, rel);
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, content);
  return validator.run([file]).map((d) => `${d.severity} ${d.rule} ${d.message}`);
};

let failures = 0;
const check = (label, fn) => {
  try { fn(); console.log(`ok    ${label}`); }
  catch (e) { failures++; console.log(`ÉCHEC ${label} : ${e.message}`); }
};

check('vue valide : aucun diagnostic', () => deepStrictEqual(
  run('views/projet.yaml', 'Table: Projet\nViews:\n  - { Name: Mes vues, Columns: [Nom, { Name: Code, Width: 200 }] }\n'), []));

check('formulaire valide : aucun diagnostic', () => deepStrictEqual(
  run('forms/projet.yaml', 'Table: Projet\nForms:\n  - Name: principal\n    Tabs:\n      - Name: general\n        Sections:\n          - { Name: infos, Columns: [Nom, Code] }\n'), []));

check('vue en double', () => {
  const d = run('views/projet.yaml', 'Table: Projet\nViews:\n  - { Name: V, Columns: [Nom] }\n  - { Name: v, Columns: [Code] }\n');
  deepStrictEqual(d, ['error model Vue \'v\' en double']);
});

check('doublon de table entre deux fichiers', () => {
  const a = join(root, 'views/a.yaml');
  const b = join(root, 'views/b.yaml');
  writeFileSync(a, 'Table: Projet\nViews:\n  - { Name: V, Columns: [Nom] }\n');
  writeFileSync(b, 'Table: projet\nViews:\n  - { Name: W, Columns: [Nom] }\n');
  const d = validator.run([a, b]).map((x) => `${x.severity} ${x.rule} ${x.message}`);
  deepStrictEqual(d, ['error model Table \'projet\' déjà décrite dans ' + a]);
});

check('onglet, section et champ en double dans un formulaire', () => {
  const d = run('forms/doublons.yaml', `Table: Projet
Forms:
  - Name: F
    Tabs:
      - { Name: t, Sections: [{ Name: s, Columns: [Nom, Code] }] }
      - { Name: T, Sections: [{ Name: s, Columns: [Nom] }] }
`);
  deepStrictEqual(d, [
    'error model Onglet \'T\' en double',
    'error model Section \'s\' en double dans le formulaire',
    'error model Colonne \'Nom\' déjà placée dans le formulaire',
  ]);
});

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
