// Test hors ligne de pp variables : plan() sur des définitions déjà chargées (création, rien à faire,
// définition modifiée, type changé, valeur ajoutée/modifiée/supprimée, valeur retirée de la solution, --destructive).
// node scripts/variables-test.mjs
import { deepStrictEqual } from 'node:assert';
import { plan, resolveSpec, TYPES } from '../core/variables.mjs';

const ctx = { solution: 'MaSolution', prefix: 'pptst' };
const model = (spec) => resolveSpec(spec, ctx);
// Variable de l'environnement ; current = sa valeur (hors solution par défaut). displayName par défaut = le nom nu.
const v = (schema, type, { displayName = schema.split('_').pop(), description = null, def = null, inSolution = true, current } = {}) => ({
  environmentvariabledefinitionid: 'def-' + schema,
  schemaname: schema,
  displayname: displayName,
  description,
  type: TYPES[type],
  defaultvalue: def,
  inSolution,
  current: current && { id: 'val-' + schema, inSolution: false, ...current },
});
const shape = (s) => ({ op: s.op, label: s.label });
const run = (spec, vars, opts = { destructive: false }) => plan(model(spec), { vars, types: { definition: 1, value: 2 } }, ctx, opts);

let failures = 0;
const check = (label, fn) => {
  try { fn(); console.log(`ok    ${label}`); }
  catch (e) { failures++; console.log(`ÉCHEC ${label} : ${e.message}`); }
};

check('création : définition et valeur', () => {
  const r = run([{ Name: 'UrlApi', Type: 'String', Value: 'https://x' }], []);
  deepStrictEqual(r.steps.map(shape), [
    { op: '+', label: 'pptst_UrlApi (String)' },
    { op: '+', label: 'pptst_UrlApi : valeur' },
  ]);
});

check('rien à faire : identique, valeur hors solution', () => {
  const r = run([{ Name: 'UrlApi', Type: 'String', Value: 'https://x' }], [v('pptst_UrlApi', 'String', { current: { value: 'https://x' } })]);
  deepStrictEqual(r.steps, []);
});

check('définition modifiée : nom affiché et défaut', () => {
  const r = run(
    [{ Name: 'UrlApi', Type: 'String', DisplayName: 'URL API', Default: 'd' }],
    [v('pptst_UrlApi', 'String', { displayName: 'Ancien', def: 'autre' })],
  );
  deepStrictEqual(r.steps.map(shape), [{ op: '~', label: 'pptst_UrlApi : nom affiché, défaut' }]);
});

check('type changé : erreur, aucune étape', () => {
  const r = run([{ Name: 'UrlApi', Type: 'Number' }], [v('pptst_UrlApi', 'String')]);
  deepStrictEqual(r.steps, []);
  deepStrictEqual(r.errors.length, 1);
});

check('valeur modifiée', () => {
  const r = run([{ Name: 'UrlApi', Type: 'String', Value: 'nouveau' }], [v('pptst_UrlApi', 'String', { current: { value: 'ancien' } })]);
  deepStrictEqual(r.steps.map(shape), [{ op: '~', label: 'pptst_UrlApi : valeur' }]);
});

check('booléen : yes/no stocké, valeur absente du YAML signalée', () => {
  const r = run([{ Name: 'Flag', Type: 'Boolean' }], [v('pptst_Flag', 'Boolean', { current: { value: 'yes' } })]);
  deepStrictEqual(r.steps, []);
  deepStrictEqual(r.warnings, ['pptst_Flag : valeur dans l\'environnement, absente du YAML (--destructive la supprime)']);
});

check('--destructive : valeur absente du YAML supprimée', () => {
  const r = run([{ Name: 'Flag', Type: 'Boolean' }], [v('pptst_Flag', 'Boolean', { current: { value: 'yes' } })], { destructive: true });
  deepStrictEqual(r.steps.map(shape), [{ op: '-', label: 'pptst_Flag : valeur (le défaut s\'applique)' }]);
});

check('valeur dans la solution : retirée de la solution (sinon déployée)', () => {
  const r = run([{ Name: 'UrlApi', Type: 'String', Value: 'https://x' }], [v('pptst_UrlApi', 'String', { current: { value: 'https://x', inSolution: true } })]);
  deepStrictEqual(r.steps.map(shape), [{ op: '~', label: 'pptst_UrlApi : valeur retirée de la solution (sinon déployée avec elle)' }]);
});

check('dans la solution, absente du YAML : avertissement puis suppression au destructif', () => {
  const r1 = run([], [v('pptst_Orphelin', 'String')]);
  deepStrictEqual(r1.warnings, ['pptst_Orphelin : dans la solution, absente du YAML (--destructive la supprime)']);
  const r2 = run([], [v('pptst_Orphelin', 'String')], { destructive: true });
  deepStrictEqual(r2.steps.map(shape), [{ op: '-', label: 'pptst_Orphelin' }]);
});

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
