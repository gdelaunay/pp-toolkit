// Test hors ligne de pp mda : plan() sur des specs et un environnement déjà chargés
// (app créée, table introuvable, sitemap créé/remplacé, rien à faire, composant en trop, --destructive, nom changé).
// node scripts/model-apps-test.mjs
import { deepStrictEqual } from 'node:assert';
import { plan } from '../core/model-apps.mjs';

const ctx = { solution: 'MaSolution', prefix: 'pptst', language: 1036 };
const TABLE = 1, SITEMAP = 62;
// Table chargée (mda n'utilise que MetadataId/LogicalName, plus views/forms si cités)
const table = (name, { views, forms } = {}) => ({ MetadataId: `meta-${name}`, LogicalName: name, views, forms });
// Sitemap d'env qui « outline » identique à celui généré pour un groupe 'Groupe' avec la table
const sitemapOk = (id = 'sm1') => ({ sitemapid: id, sitemapnameunique: 'pptst_monapp', sitemapxml:
  `<SiteMap><Group><Titles><Title LCID="1036" Title="Groupe" /></Titles><SubArea Entity="pptst_projet" /></Group></SiteMap>` });
const spec = (nav = [{ Group: 'Groupe', Tables: ['Projet'] }]) => [{ Name: 'Mon App', UniqueName: 'MonApp', Navigation: nav }];
const shape = (s) => ({ op: s.op, label: s.label });
// Composants d'une app existante : la table du YAML + le sitemap (sinon le plan veut les rattacher)
const comps = (sitemapId = 'sm1') => [{ componenttype: TABLE, objectid: 'meta-pptst_projet' }, { componenttype: SITEMAP, objectid: sitemapId }];
const run = (specs, { apps, tables, members = [] }, opts = { destructive: false }) =>
  plan(specs, { apps: new Map(apps), tables: new Map(tables), members: new Set(members) }, ctx, opts);

let failures = 0;
const check = (label, fn) => {
  try { fn(); console.log(`ok    ${label}`); }
  catch (e) { failures++; console.log(`ÉCHEC ${label} : ${e.message}`); }
};

const tables1 = [['projet', table('pptst_projet')]];

check('app absente : création (app, sitemap, composants)', () => {
  const r = run(spec(), { apps: [], tables: tables1 });
  deepStrictEqual(r.steps.map(shape).map((s) => s.op), ['+', '+', '+']);
  deepStrictEqual(r.steps[1].label, 'app pptst_MonApp : sitemap (1 groupe(s))');
  deepStrictEqual(r.steps[2].label, 'app pptst_MonApp : ajout de tables pptst_projet');
  deepStrictEqual(r.touched, []); // id de la nouvelle app, connu seulement à l'exécution
});

check('table introuvable : erreur, spec sautée', () => {
  const r = run(spec(), { apps: [], tables: [] });
  deepStrictEqual(r.steps, []);
  deepStrictEqual(r.errors, ["App 'Mon App' : table 'Projet' introuvable dans l'environnement."]);
});

check('rien à faire : app et sitemap identiques, tout rattaché', () => {
  const app = { appmoduleid: 'app1', uniquename: 'pptst_MonApp', name: 'Mon App', description: null, sitemap: sitemapOk(), components: comps() };
  const r = run(spec(), { apps: [['pptst_monapp', app]], tables: tables1, members: ['app1', 'sm1'] });
  deepStrictEqual(r.steps, []);
});

check('sitemap différent : remplacé', () => {
  const app = { appmoduleid: 'app1', uniquename: 'pptst_MonApp', name: 'Mon App', description: null, sitemap: { sitemapid: 'sm1', sitemapxml: '<SiteMap/>' }, components: comps() };
  const r = run(spec(), { apps: [['pptst_monapp', app]], tables: tables1, members: ['app1', 'sm1'] });
  deepStrictEqual(r.steps.map(shape), [{ op: '~', label: 'app pptst_MonApp : sitemap (1 groupe(s))' }]);
});

check('composant en trop : signalé, retiré en destructif', () => {
  const extra = { componenttype: TABLE, objectid: 'meta-pptst_autre' };
  const app = (sitemap) => ({ appmoduleid: 'app1', uniquename: 'pptst_MonApp', name: 'Mon App', description: null, sitemap, components: [...comps(), extra] });
  const sm = sitemapOk();
  const r1 = run(spec(), { apps: [['pptst_monapp', app(sm)]], tables: tables1, members: ['app1', 'sm1'] });
  deepStrictEqual(r1.warnings.length, 1);
  const r2 = run(spec(), { apps: [['pptst_monapp', app(sm)]], tables: tables1, members: ['app1', 'sm1'] }, { destructive: true });
  deepStrictEqual(r2.steps.map((s) => s.op), ['-']); // retrait via SaveAppModule
});

check('nom changé : app enregistrée', () => {
  const app = { appmoduleid: 'app1', uniquename: 'pptst_MonApp', name: 'Ancien nom', description: null, sitemap: sitemapOk(), components: comps() };
  const r = run(spec(), { apps: [['pptst_monapp', app]], tables: tables1, members: ['app1', 'sm1'] });
  deepStrictEqual(r.steps.map(shape), [{ op: '~', label: 'app pptst_MonApp : nom, description' }]);
});

check('vue citée introuvable : erreur', () => {
  const tables = [['projet', table('pptst_projet', { views: [{ savedqueryid: 'v1', name: 'Autre' }] })]];
  const r = run(spec([{ Group: 'Groupe', Tables: [{ Table: 'Projet', Views: ['Mes vues'] }] }]), { apps: [], tables });
  deepStrictEqual(r.steps, []);
  deepStrictEqual(r.errors, ["App 'Mon App' : vue 'Mes vues' introuvable pour pptst_projet (à créer avec pp views push ?)."]);
});

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
