// Test hors ligne de pp connections : plan() sur des références déjà chargées (création, mise à jour,
// rien à faire, ajout à la solution, connecteur changé, reference absente du YAML, --destructive).
// node scripts/connections-test.mjs
import { deepStrictEqual } from 'node:assert';
import { plan, resolveSpec } from '../core/connections.mjs';

const ctx = { solution: 'MaSolution', prefix: 'pptst' };
const model = (spec) => resolveSpec(spec, ctx);
// Référence de l'environnement : logique préfixée en minuscules, connecteur sous forme API
const ref = (name, connector, { displayName = name, description = null, inSolution = true, id = 'id-' + name } = {}) => ({
  connectionreferenceid: id,
  connectionreferencelogicalname: name,
  connectionreferencedisplayname: displayName,
  connectorid: `/providers/Microsoft.PowerApps/apis/${connector}`,
  description,
  inSolution,
});
const shape = (r) => ({ op: r.op, label: r.label });
const run = (spec, refs, opts = { destructive: false }) => plan(model(spec), { refs, componentType: 1 }, ctx, opts);

let failures = 0;
const check = (label, fn) => {
  try { fn(); console.log(`ok    ${label}`); }
  catch (e) { failures++; console.log(`ÉCHEC ${label} : ${e.message}`); }
};

check('création : référence absente de l\'environnement', () => {
  const r = run([{ Name: 'Outlook', Connector: 'shared_office365' }], []);
  deepStrictEqual(r.steps.map(shape), [{ op: '+', label: 'pptst_outlook (shared_office365)' }]);
  deepStrictEqual([r.warnings, r.errors], [[], []]);
});

check('rien à faire : identique et déjà dans la solution', () => {
  const r = run([{ Name: 'Outlook', Connector: 'shared_office365' }], [ref('pptst_outlook', 'shared_office365', { displayName: 'Outlook' })]);
  deepStrictEqual(r.steps, []);
});

check('mise à jour : nom affiché et description', () => {
  const r = run(
    [{ Name: 'Outlook', Connector: 'shared_office365', DisplayName: 'Boîte', Description: 'd' }],
    [ref('pptst_outlook', 'shared_office365', { displayName: 'Ancien', description: 'autre' })],
  );
  deepStrictEqual(r.steps.map(shape), [{ op: '~', label: 'pptst_outlook : nom affiché, description' }]);
});

check('ajout à la solution : référence existante hors solution', () => {
  const r = run([{ Name: 'Outlook', Connector: 'shared_office365' }], [ref('pptst_outlook', 'shared_office365', { displayName: 'Outlook', inSolution: false })]);
  deepStrictEqual(r.steps.map(shape), [{ op: '+', label: 'pptst_outlook : ajout à la solution (référence existante)' }]);
});

check('connecteur changé : erreur, aucune étape', () => {
  const r = run([{ Name: 'Outlook', Connector: 'shared_bing' }], [ref('pptst_outlook', 'shared_office365')]);
  deepStrictEqual(r.steps, []);
  deepStrictEqual(r.errors.length, 1);
});

check('dans la solution, absente du YAML : avertissement sans --destructive', () => {
  const r = run([], [ref('pptst_orphelin', 'shared_x')]);
  deepStrictEqual(r.steps, []);
  deepStrictEqual(r.warnings, ['pptst_orphelin : dans la solution, absente du YAML (--destructive la supprime)']);
});

check('--destructive : suppression d\'une référence au nôtre', () => {
  const r = run([], [ref('pptst_orphelin', 'shared_x')], { destructive: true });
  deepStrictEqual(r.steps.map(shape), [{ op: '-', label: 'pptst_orphelin' }]);
});

check('--destructive : une référence d\'un autre publisher n\'est pas supprimée', () => {
  const r = run([], [ref('msdyn_orphelin', 'shared_x')], { destructive: true });
  deepStrictEqual(r.steps, []);
  deepStrictEqual(r.warnings, ['msdyn_orphelin : dans la solution, absente du YAML']);
});

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
