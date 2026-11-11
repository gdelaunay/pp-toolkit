// Test hors ligne de pp tables : plan() async avec un faux dv qui rejoue des métadonnées Dataverse
// (table absente → création, existante identique → rien, écart → ~, colonne en trop → warning / - en destructif).
// node scripts/tables-test.mjs
import { deepStrictEqual } from 'node:assert';
import { resolveSpecs, plan } from '../core/tables.mjs';

const ctx = { solution: 'S', prefix: 'pptst', language: 1036, optionPrefix: 10000 };
const lbl = (t) => ({ LocalizedLabels: [{ Label: t, LanguageCode: 1036 }] });
const specs = (over = {}) => resolveSpecs([{
  file: 'x',
  data: { Tables: [{
    SchemaName: 'Projet', DisplayName: 'Projet', DisplayCollectionName: 'Projets',
    PrimaryName: { SchemaName: 'Nom', DisplayName: 'Nom' },
    Attributes: [{ SchemaName: 'Note', AttributeType: 'String', DisplayName: 'Note' }, ...over.extra ?? []],
    ...over.table,
  }] },
}], { prefix: 'pptst' });

// Colonne texte de l'environnement, au défaut du YAML (rien à faire si le YAML ne dit rien de plus)
const attr = (logical, display, extra = {}) => ({
  LogicalName: logical, SchemaName: logical.replace('pptst_', ''), DisplayName: lbl(display),
  AttributeTypeName: { Value: 'StringType' }, IsCustomAttribute: true,
  MaxLength: 100, FormatName: { Value: 'Text' }, RequiredLevel: { Value: 'None' }, IsAuditEnabled: { Value: true }, ...extra,
});
// Métadonnées de la table existante : nom principal + Note ; `extra` = colonnes en plus, `table` = propriétés changées
const existing = ({ extra = [], note, ...table } = {}) => ({
  LogicalName: 'pptst_projet', SchemaName: 'Projet', IsCustomEntity: true, PrimaryNameAttribute: 'pptst_nom',
  DisplayName: lbl('Projet'), DisplayCollectionName: lbl('Projets'),
  OwnershipType: 'UserOwned', HasActivities: false, HasNotes: false, ChangeTrackingEnabled: false,
  IsAuditEnabled: { Value: false }, IsQuickCreateEnabled: false, EntityColor: null,
  Attributes: [attr('pptst_nom', 'Nom', { RequiredLevel: { Value: 'ApplicationRequired' } }), note ?? attr('pptst_note', 'Note'), ...extra],
  Keys: [], ManyToOneRelationships: [], ManyToManyRelationships: [], ...table,
});

// Faux dv : la table est renvoyée par find si `env` fourni ; get détaille les colonnes String
const fakeDv = (env) => {
  const details = env ? Object.fromEntries(env.Attributes.map((a) => [a.LogicalName, { ...a, ...(env.details?.[a.LogicalName] ?? {}) }])) : {};
  return {
    find: async (p) => (/EntityDefinitions\(LogicalName='pptst_projet'\)\?\$select=LogicalName,SchemaName/.test(p) ? env : undefined),
    get: async (p) => (/StringAttributeMetadata/.test(p) ? { value: Object.values(details) } : { value: [] }),
    getAll: async () => [],
    post: async () => ({}), put: async () => ({}), patch: async () => ({}), delete: async () => {},
  };
};

const steps = (r) => r.steps.map((s) => ({ kind: s.kind, op: s.op, label: s.label }));

let failures = 0;
const check = async (label, fn) => {
  try { await fn(); console.log(`ok    ${label}`); }
  catch (e) { failures++; console.log(`ÉCHEC ${label} : ${e.message}`); }
};

await check('table absente : création', async () => {
  const r = await plan(fakeDv(undefined), specs(), ctx, {});
  deepStrictEqual(steps(r).filter((s) => s.kind === 'table'), [{ kind: 'table', op: '+', label: 'pptst_projet ("Projet")' }]);
});

await check('existante identique : rien à faire', async () => {
  const r = await plan(fakeDv(existing()), specs(), ctx, {});
  deepStrictEqual([r.steps, r.warnings, r.errors], [[], [], []]);
});

await check('écart de libellé : modification (~)', async () => {
  const r = await plan(fakeDv(existing({ DisplayName: lbl('Ancien') })), specs(), ctx, {});
  deepStrictEqual(steps(r).find((s) => s.kind === 'table').op, '~');
});

await check('colonne en trop : signalée, retirée en destructif', async () => {
  const env = existing({ extra: [attr('pptst_orphelin', 'Orphelin')] });
  const r1 = await plan(fakeDv(env), specs(), ctx, {});
  deepStrictEqual(r1.warnings, ['pptst_projet.pptst_orphelin : présente dans l\'environnement, absente du YAML.']);
  const r2 = await plan(fakeDv(env), specs(), ctx, { destructive: true });
  deepStrictEqual(steps(r2).filter((s) => s.op === '-'), [{ kind: 'colonne', op: '-', label: 'pptst_projet.pptst_orphelin (String)' }]);
});

await check('type de colonne changé : recréée seulement en destructif', async () => {
  // Note est Memo dans l'environnement, String dans le YAML : la colonne ne se modifie pas, elle se recrée
  const env = existing({ note: { ...attr('pptst_note', 'Note'), AttributeTypeName: { Value: 'MemoType' }, MaxLength: 2000 } });
  const r1 = await plan(fakeDv(env), specs(), ctx, {});
  deepStrictEqual(r1.warnings.some((w) => w.includes('pptst_note') && w.includes('--destructive la recrée')), true);
  const r2 = await plan(fakeDv(env), specs(), ctx, { destructive: true });
  deepStrictEqual(steps(r2).some((s) => s.op === '-' && s.label.includes('pptst_note')), true);
});

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
