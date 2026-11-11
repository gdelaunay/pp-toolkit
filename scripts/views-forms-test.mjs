// Test hors ligne de pp views/forms : plan() sur des specs et une table déjà chargée
// (vue/formulaire créé, colonne ajoutée, absence du YAML, --destructive, table introuvable).
// node scripts/views-forms-test.mjs
import { deepStrictEqual } from 'node:assert';
import { plan } from '../core/views-forms.mjs';

const ctx = { solution: 'MaSolution', prefix: 'pptst', language: 1036 };
const col = (name, type = 'StringType') => ({ LogicalName: `pptst_${name.toLowerCase()}`, SchemaName: name, AttributeTypeName: { Value: type } });
// Table chargée ; views/forms = l'existant de l'environnement
const table = (views = [], forms = []) => ({
  MetadataId: 'meta-projet', LogicalName: 'pptst_projet', ObjectTypeCode: 10000,
  PrimaryIdAttribute: 'pptst_projetid', PrimaryNameAttribute: 'pptst_nom',
  Attributes: [col('Nom'), col('Code'), col('Priorite', 'IntegerType')], views, forms,
});
const shape = (s) => ({ op: s.op, label: s.label });
// members : ids déjà rattachés à la solution (sinon le plan ajoute une étape « ajout à la solution »)
const run = (specs, t, opts = { destructive: false }, members = []) =>
  plan(specs, { tables: new Map([['projet', t]]), members: new Set(members) }, ctx, opts);

let failures = 0;
const check = (label, fn) => {
  try { fn(); console.log(`ok    ${label}`); }
  catch (e) { failures++; console.log(`ÉCHEC ${label} : ${e.message}`); }
};

check('table introuvable : erreur', () => {
  const r = run([{ Table: 'Autre', Views: [{ Name: 'V', Columns: ['Nom'] }] }], table());
  deepStrictEqual(r.steps, []);
  deepStrictEqual(r.errors, ["Table 'Autre' introuvable dans l'environnement."]);
});

// --- Vues ---
check('vue créée', () => {
  const r = run([{ Table: 'Projet', Views: [{ Name: 'Mes trucs', Columns: ['Nom', 'Code'] }] }], table());
  deepStrictEqual(r.steps.map(shape), [{ op: '+', label: 'pptst_projet : Mes trucs (pptst_nom, pptst_code)' }]);
  deepStrictEqual(r.touched, ['pptst_projet']);
});

check('vue existante : colonne ajoutée', () => {
  const existing = [{ name: 'Mes trucs', savedqueryid: 'v1', fetchxml: '<fetch><entity name="pptst_projet"><attribute name="pptst_nom"/></entity></fetch>', layoutxml: '<grid><row name="result"><cell name="pptst_nom" width="150"/></row></grid>' }];
  const r = run([{ Table: 'Projet', Views: [{ Name: 'Mes trucs', Columns: ['Nom', 'Code'] }] }], table(existing), { destructive: false }, ['v1']);
  deepStrictEqual(r.steps.map(shape), [{ op: '~', label: 'pptst_projet : Mes trucs : + pptst_code' }]);
});

check('vue existante : colonne absente du YAML signalée, retirée en destructif', () => {
  const spec = [{ Table: 'Projet', Views: [{ Name: 'Mes trucs', Columns: ['Nom'] }] }];
  const existing = [{ name: 'Mes trucs', savedqueryid: 'v1', fetchxml: '<fetch><entity name="pptst_projet"><attribute name="pptst_nom"/><attribute name="pptst_code"/></entity></fetch>', layoutxml: '<grid><row name="result"><cell name="pptst_nom"/><cell name="pptst_code"/></row></grid>' }];
  const r1 = run(spec, table(existing));
  deepStrictEqual(r1.warnings, ['pptst_projet, Vue \'Mes trucs\' : colonne pptst_code absente du YAML (--destructive la retire)']);
  const r2 = run(spec, table(existing), { destructive: true }, ['v1']);
  deepStrictEqual(r2.steps.map(shape), [{ op: '-', label: 'pptst_projet : Mes trucs : - pptst_code' }]);
});

check('vue hors solution rattachée', () => {
  const existing = [{ name: 'Mes trucs', savedqueryid: 'v1', fetchxml: '<fetch><entity name="pptst_projet"><attribute name="pptst_nom"/></entity></fetch>', layoutxml: '<grid><row name="result"><cell name="pptst_nom"/></row></grid>' }];
  const r = run([{ Table: 'Projet', Views: [{ Name: 'Mes trucs', Columns: ['Nom'] }] }], table(existing));
  deepStrictEqual(r.steps.map(shape), [{ op: '+', label: 'pptst_projet : Mes trucs : ajout à la solution' }]);
});

// --- Formulaires ---
check('formulaire créé', () => {
  const r = run([{ Table: 'Projet', Forms: [{ Name: 'F1', Tabs: [{ Name: 't1', Sections: [{ Name: 's1', Columns: ['Nom'] }] }] }] }], table());
  deepStrictEqual(r.steps.map(shape), [{ op: '+', label: 'pptst_projet : F1' }]);
});

check('formulaire existant : champ absent du YAML signalé, retiré en destructif', () => {
  const formxml = '<form><tabs><tab name="t1"><columns><column><sections><section name="s1"><rows><row><cell><control datafieldname="pptst_nom"/></cell><cell><control datafieldname="pptst_code"/></cell></row></rows></section></sections></column></columns></tab></tabs></form>';
  const existing = [{ name: 'F1', formid: 'f1', formxml }];
  const spec = [{ Table: 'Projet', Forms: [{ Name: 'F1', Tabs: [{ Name: 't1', Sections: [{ Name: 's1', Columns: ['Nom'] }] }] }] }];
  const r1 = run(spec, table([], existing));
  deepStrictEqual(r1.warnings.length, 1);
  const r2 = run(spec, table([], existing), { destructive: true }, ['f1']);
  deepStrictEqual(r2.steps.map(shape), [{ op: '-', label: 'pptst_projet : F1 : - pptst_code' }]);
});

check('colonne inconnue dans le YAML : pas d\'étape pour la vue', () => {
  const r = run([{ Table: 'Projet', Views: [{ Name: 'V', Columns: ['Inconnu'] }] }], table());
  deepStrictEqual(r.steps, []);
  deepStrictEqual(r.errors, ["Vue 'V' : colonne 'Inconnu' introuvable dans pptst_projet."]);
});

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
