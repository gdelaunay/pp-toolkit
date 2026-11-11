// Test hors ligne de tables-schema : un YAML valide ne produit rien, les écarts de cohérence (doublons,
// MinValue>MaxValue, DateOnly) produisent les bons diagnostics. Écrasé par des fichiers dans un projet temporaire.
// node validators/tables-schema/test.mjs
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deepStrictEqual } from 'node:assert';
import validator from './index.mjs';

const root = mkdtempSync(join(tmpdir(), 'pp-tables-'));
const dir = join(root, 'tables');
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

const VALIDE = `GlobalOptionSets:
  - { Name: Statut, DisplayName: Statut, Options: [Brouillon, Actif] }
Tables:
  - SchemaName: Projet
    DisplayName: Projet
    DisplayCollectionName: Projets
    PrimaryName: { SchemaName: Nom, DisplayName: Nom }
    Attributes:
      - { SchemaName: Code, AttributeType: String, DisplayName: Code }
      - { SchemaName: Note, AttributeType: Integer, DisplayName: Note, MinValue: 0, MaxValue: 10 }
      - { SchemaName: Echeance, AttributeType: DateTime, DisplayName: Echeance, DateTimeBehavior: DateOnly, Format: DateOnly }
      - { SchemaName: Etat, AttributeType: Picklist, DisplayName: Etat, GlobalOptionSet: Statut }
`;

check('YAML valide : aucun diagnostic', () => deepStrictEqual(run('valide.yaml', VALIDE), []));

check('table et colonne en double', () => {
  const d = run('doublons.yaml', `Tables:
  - { SchemaName: A, DisplayName: A, DisplayCollectionName: A, PrimaryName: { SchemaName: N, DisplayName: N },
      Attributes: [ { SchemaName: C, AttributeType: String, DisplayName: C }, { SchemaName: c, AttributeType: String, DisplayName: C2 } ] }
  - { SchemaName: a, DisplayName: A2, DisplayCollectionName: A, PrimaryName: { SchemaName: N, DisplayName: N } }
`);
  deepStrictEqual(d.filter((x) => x.includes('déjà définie')), [
    'error model Colonne \'c\' déjà définie dans \'A\'',
    'error model Table \'a\' déjà définie',
  ]);
});

check('MinValue > MaxValue, DateOnly sans Format, choix global en double', () => {
  const d = run('regles.yaml', `GlobalOptionSets:
  - { Name: S, DisplayName: S, Options: [A] }
  - { Name: s, DisplayName: S, Options: [B] }
Tables:
  - SchemaName: T
    DisplayName: T
    DisplayCollectionName: T
    PrimaryName: { SchemaName: N, DisplayName: N }
    Attributes:
      - { SchemaName: I, AttributeType: Integer, DisplayName: I, MinValue: 10, MaxValue: 1 }
      - { SchemaName: D, AttributeType: DateTime, DisplayName: D, DateTimeBehavior: DateOnly, Format: DateAndTime }
`);
  deepStrictEqual(d, [
    'error model Choix global \'s\' déjà défini',
    'error model MinValue supérieur à MaxValue',
    'error model DateTimeBehavior DateOnly impose Format: DateOnly',
  ]);
});

check('option en double et référence de choix global inconnue (avertissement)', () => {
  const d = run('refs.yaml', `Tables:
  - SchemaName: T
    DisplayName: T
    DisplayCollectionName: T
    PrimaryName: { SchemaName: N, DisplayName: N }
    Attributes:
      - { SchemaName: P, AttributeType: Picklist, DisplayName: P, Options: [A, a] }
      - { SchemaName: G, AttributeType: Picklist, DisplayName: G, GlobalOptionSet: Absent }
`);
  deepStrictEqual(d, [
    'error model Option \'a\' en double',
    'warning model Choix global \'Absent\' absent du YAML (doit exister dans l\'environnement)',
  ]);
});

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
