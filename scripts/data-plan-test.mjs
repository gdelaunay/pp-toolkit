// Test hors ligne de pp data (plan) : enregistrements résolus contre un faux dv (création avec lookup lié,
// mise à jour d'un écart, rien à faire, suppression en destructif, clés en double, lookup cible absente).
// node scripts/data-plan-test.mjs
import { deepStrictEqual } from 'node:assert';
import { plan } from '../core/data.mjs';

const ctx = { solution: 'S', prefix: 'pptst', language: 1036 };
const GUID = '00000000-0000-0000-0000-00000000aaaa';
const col = (logical, schema, type) => ({ LogicalName: logical, SchemaName: schema, AttributeTypeName: { Value: `${type}Type` }, IsValidForCreate: true, IsValidForUpdate: true, IsCustomAttribute: true, AttributeOf: null });
const projet = {
  LogicalName: 'pptst_projet', SchemaName: 'Projet', EntitySetName: 'pptst_projets',
  PrimaryIdAttribute: 'pptst_projetid', PrimaryNameAttribute: 'pptst_nom',
  Attributes: [col('pptst_projetid', 'ProjetId', 'Uniqueidentifier'), col('pptst_nom', 'Nom', 'String'), col('pptst_code', 'Code', 'String'), col('pptst_client', 'Client', 'Lookup')],
  Keys: [{ KeyAttributes: ['pptst_code'], EntityKeyIndexStatus: 'Active' }],
  ManyToOneRelationships: [{ ReferencingAttribute: 'pptst_client', ReferencedEntity: 'account', ReferencingEntityNavigationPropertyName: 'pptst_Client' }],
  ManyToManyRelationships: [],
};
const account = {
  LogicalName: 'account', SchemaName: 'Account', EntitySetName: 'accounts',
  PrimaryIdAttribute: 'accountid', PrimaryNameAttribute: 'name',
  Attributes: [col('accountid', 'AccountId', 'Uniqueidentifier'), col('name', 'Name', 'String')],
  Keys: [], ManyToOneRelationships: [], ManyToManyRelationships: [],
};
const meta = { 'pptst_projet': projet, account };
// P1 existe dans l'environnement (nom « Ancien ») ; le lookup par nom « Contoso » pointe sur GUID
const envRow = { pptst_projetid: 'pppp-1111', pptst_code: 'P1', pptst_nom: 'Ancien' };
const fakeDv = () => ({
  base: 'https://env',
  find: async (p) => { const m = /EntityDefinitions\(LogicalName='([^']+)'/.exec(p); return m && meta[m[1]] ? structuredClone(meta[m[1]]) : undefined; },
  get: async () => ({ value: [] }),
  getAll: async (p) => {
    if (/accounts\?/.test(p)) return /Contoso/.test(decodeURIComponent(p)) ? [{ accountid: GUID }] : [];
    if (/pptst_projets/.test(p)) {
      if (/P1/.test(decodeURIComponent(p))) return [envRow];
      if (/\$filter=/.test(p)) return [];
      return [{ pptst_projetid: 'zzzz', pptst_code: 'ZZZ', 'pptst_code@OData.Community.Display.V1.FormattedValue': 'ZZZ' }];
    }
    return [];
  },
  post: async () => ({}), put: async () => ({}), patch: async () => ({}), delete: async () => {},
});
const file = (name, records) => ({ file: name, format: 'yaml', table: 'projet', key: ['Code'], records: records.map(([Nom, Code, Client]) => ({ id: undefined, values: Client ? { Nom, Code, Client } : { Nom, Code }, manyToMany: undefined })) });

let failures = 0;
const check = async (label, fn) => {
  try { await fn(); console.log(`ok    ${label}`); }
  catch (e) { failures++; console.log(`ÉCHEC ${label} : ${e.message}`); }
};

const lines = (r) => r.summary.flatMap((s) => s.lines.map((l) => ({ op: l.op, label: l.label })));

await check('création avec lookup lié', async () => {
  const r = await plan(fakeDv(), [file('a.yaml', [['Nouveau', 'P9', 'Contoso']])], ctx, {});
  deepStrictEqual(lines(r), [{ op: '+', label: 'P9' }]);
  deepStrictEqual(r.errors, []);
});

await check('mise à jour d\'un écart', async () => {
  const r = await plan(fakeDv(), [file('b.yaml', [['Modif', 'P1']])], ctx, {});
  deepStrictEqual(r.summary[0].lines, [{ op: '~', label: 'P1', detail: 'pptst_nom : "Ancien" → "Modif"' }]);
});

await check('identique : rien à faire', async () => {
  const r = await plan(fakeDv(), [file('c.yaml', [['Ancien', 'P1']])], ctx, {});
  deepStrictEqual([r.summary[0].lines, r.summary[0].unchanged], [[], 1]);
});

await check('destructif : enregistrement de la table absent du fichier supprimé', async () => {
  const r = await plan(fakeDv(), [file('c.yaml', [['Ancien', 'P1']])], ctx, { destructive: true });
  deepStrictEqual(lines(r), [{ op: '-', label: 'ZZZ' }]);
});

await check('clés en double : erreur', async () => {
  const r = await plan(fakeDv(), [file('d.yaml', [['A', 'X'], ['B', 'x']])], ctx, {});
  deepStrictEqual(r.errors.map((e) => e.message), ['enregistrement x en double (même clé que X)']);
});

await check('lookup vers table absente : erreur', async () => {
  const r = await plan(fakeDv(), [file('e.yaml', [['A', 'Y', 'Introuvable']])], ctx, {});
  deepStrictEqual(r.errors.map((e) => e.message), ['enregistrement Y : pptst_client : account \'Introuvable\' introuvable']);
});

await check('run(dv) : patch création avec liaison, mise à jour ciblée', async () => {
  const calls = [];
  const dv = { ...fakeDv(), patch: async (p, b) => calls.push([p, JSON.stringify(b)]) };
  const rr = await plan(fakeDv(), [file('a.yaml', [['Nouveau', 'P9', 'Contoso']]), file('b.yaml', [['Modif', 'P1']])], ctx, {});
  for (const phase of rr.phases) for (const step of phase) await step.run(dv);
  deepStrictEqual(calls.length, 2); // une création, une mise à jour
  deepStrictEqual(calls.some((c) => c[1].includes('@odata.bind') && c[1].includes('/accounts(' + GUID + ')')), true);
  deepStrictEqual(calls.some((c) => c[0].includes('pppp-1111') && c[1] === '{"pptst_nom":"Modif"}'), true);
});

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
