// Test hors ligne de pp data : CSV (lecture, écriture), conversion des valeurs, validateur data-schema sur un projet fictif.
// node scripts/data-test.mjs
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deepStrictEqual } from 'node:assert';
import { parseCsv, stringifyCsv } from '../core/csv.mjs';
import { apiValue } from '../core/data.mjs';
import validator from '../validators/data-schema/index.mjs';

let failures = 0;
const check = (label, fn) => {
  try {
    fn();
    console.log(`ok    ${label}`);
  } catch (e) {
    console.log(`ECHEC ${label} → ${e.message.split('\n')[0]}`);
    failures++;
  }
};

check('CSV : guillemets, virgule, saut de ligne, BOM, ligne vide', () => {
  const rows = parseCsv('\uFEFFa,b\r\n"x, y","l1\nl2"\r\n\r\n"q""q",\r\n');
  deepStrictEqual(rows.map((r) => r.cells), [['a', 'b'], ['x, y', 'l1\nl2'], ['q"q', '']]);
  deepStrictEqual(rows.map((r) => r.line), [1, 2, 5]);
});
check('CSV : séparateur ; détecté', () => deepStrictEqual(parseCsv('a;b\n1,5;2').map((r) => r.cells), [['a', 'b'], ['1,5', '2']]));
check('CSV : aller-retour', () => {
  const cells = [['id', 'nom'], ['1', 'a, "b"'], ['2', '']];
  deepStrictEqual(parseCsv(stringifyCsv(cells[0], cells.slice(1))).map((r) => r.cells), cells);
});

const options = [{ value: 1, labels: [{ text: 'Actif', language: 1036 }] }, { value: 2, labels: [{ text: 'Clos', language: 1036 }] }];
check('valeurs : nombres, virgule décimale, dates', () => {
  deepStrictEqual(apiValue({ type: 'Decimal' }, '12,5'), 12.5);
  deepStrictEqual(apiValue({ type: 'DateTime', dateOnly: true }, '2026-11-01T10:00:00Z'), '2026-11-01');
  deepStrictEqual(apiValue({ type: 'DateTime' }, '2026-11-01T10:00:00'), '2026-11-01T10:00:00Z');
  deepStrictEqual(apiValue({ type: 'DateTime' }, '2026-11-01T10:00:00+01:00'), '2026-11-01T09:00:00Z');
  // Format de l'export natif
  deepStrictEqual(apiValue({ type: 'DateTime' }, '2026-12-15 16:00:00.0000000'), '2026-12-15T16:00:00Z');
  deepStrictEqual(apiValue({ type: 'Boolean' }, 'True'), true);
});
check('valeurs : choix par libellé ou valeur, choix multiple, booléen par libellé', () => {
  deepStrictEqual(apiValue({ type: 'Picklist', options }, 'clos'), 2);
  deepStrictEqual(apiValue({ type: 'Picklist', options }, '1'), 1);
  deepStrictEqual(apiValue({ type: 'MultiSelectPicklist', options }, 'Clos;Actif'), '1,2');
  deepStrictEqual(apiValue({ type: 'Boolean', options: [{ value: 1, labels: [{ text: 'Oui' }] }, { value: 0, labels: [{ text: 'Non' }] }] }, 'Non'), false);
});
check('valeurs : erreurs', () => {
  for (const [column, raw] of [[{ type: 'Integer' }, '1.5'], [{ type: 'Picklist', options, logicalName: 'x' }, 'Autre'], [{ type: 'DateTime' }, '01/11/2026']]) {
    let thrown = false;
    try {
      apiValue(column, raw);
    } catch {
      thrown = true;
    }
    if (!thrown) throw new Error(`${column.type} '${raw}' accepté`);
  }
});

// Projet fictif : une table décrite dans tables/, des données YAML et CSV
const root = mkdtempSync(join(tmpdir(), 'pp-data-'));
mkdirSync(join(root, 'tables'));
mkdirSync(join(root, 'data'));
writeFileSync(join(root, 'tables', 'projet.yaml'), `Tables:
  - SchemaName: Projet
    PrimaryName: { SchemaName: Nom }
    Attributes:
      - { SchemaName: Code, AttributeType: String }
      - { SchemaName: Priorite, AttributeType: Integer }
      - { SchemaName: Statut, AttributeType: Picklist, Options: [Brouillon, Actif] }
    Keys:
      - { SchemaName: CleCode, KeyAttributes: [Code] }
`);
const project = { root, paths: { data: join(root, 'data') } };
const run = (name, content) => {
  const file = join(root, 'data', name);
  writeFileSync(file, content);
  return validator.run([file], { project });
};
const expect = (label, diagnostics, rules) => check(label, () => deepStrictEqual(diagnostics.map((d) => `${d.line}:${d.rule}`), rules));

expect('YAML valide', run('Projet.yaml', 'Records:\n  - { Nom: A, Code: P1, Statut: actif, Priorite: 2 }\n  - { Nom: B, Code: P2, pptst_statut: 1 }\n'), []);
expect('YAML : propriété inconnue, Records absent', run('Projet.yaml', 'Inconnu: 1\n'), ['1:schema', '1:schema']);
expect('YAML : valeur, option, clé en double (casse ignorée)',
  run('Projet.yaml', 'Records:\n  - Nom: A\n    Code: P1\n    Priorite: deux\n  - Nom: B\n    Code: p1\n    Statut: Clos\n'),
  ['4:model', '7:model', '5:model']);
expect('CSV valide (noms logiques, clé primaire)', run('Projet.csv', 'pptst_projetid,pptst_nom,pptst_code,pptst_statut\n,A,P1,Actif\n'), []);
expect('CSV : en-tête en double, cellules en trop', run('Projet.csv', 'a,a\n1,2,3\n'), ['1:csv', '2:csv']);
expect('CSV : option inconnue', run('Projet.csv', 'pptst_nom,pptst_code,pptst_statut\nA,P1,Clos\n'), ['2:model']);

process.exit(failures ? 1 : 0);
