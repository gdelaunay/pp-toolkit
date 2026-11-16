// Test d'or de core/canvas-datasources.mjs (en ligne, projet sandbox/) : régénère les tables de l'app fixture
// (validators/pa-formulas/fixtures/apps/Test/Test.msapr, écrite par Studio) et compare champ à champ.
// Ignorés : ordre des entrées, des clés et des relations, @odata.etag, dates de modification, origine de l'environnement. node scripts/canvas-datasources-online-test.mjs [table…]
import { isDeepStrictEqual } from 'node:util';
import { join } from 'node:path';
import { connect } from '../core/dataverse.mjs';
import { entityCatalog, tableEntries } from '../core/canvas-datasources.mjs';
import { loadProject } from '../core/project.mjs';
import { readZipEntry } from '../core/zip.mjs';

const fixture = join(import.meta.dirname, '..', 'validators', 'pa-formulas', 'fixtures', 'apps', 'Test', 'Test.msapr');
const expected = JSON.parse(readZipEntry(fixture, 'References/DataSources.json').toString('utf8')).DataSources;
// Propres à Contacts (actions liées à la table, WADL) : non générés, voir docs/fr/canvas.md
const NOT_GENERATED = new Set(['WadlMetadata', 'ApiId', 'CdsActionInfo']);

// Le serveur renvoie les relations dans un ordre variable : tableaux de métadonnées triés par MetadataId
const clean = (value) => {
  if (Array.isArray(value)) {
    const items = value.map(clean);
    return items.every((x) => x?.MetadataId) ? items.sort((a, b) => a.MetadataId.localeCompare(b.MetadataId)) : items;
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).filter(([k]) => k !== '@odata.etag' && !/^(ModifiedOn|modifiedon)$/.test(k)).map(([k, v]) => [k, cleanField(k, v)]));
  }
  return value;
};

// Dérives de l'environnement après un import de solution, sans rapport avec le générateur :
// AutoNumberFormat passe de null à "", DefaultFormValue de null à -1, les attributs XML des vues changent d'ordre
const sortAttributes = (xml) => xml.replace(/<(\w+)((?:\s+[\w:]+="[^"]*")+)\s*(\/?)>/g,
  (_, tag, attrs, close) => `<${tag} ${attrs.trim().match(/[\w:]+="[^"]*"/g).sort().join(' ')}${close}>`);
const cleanField = (key, value) => {
  if ((key === 'AutoNumberFormat' && value === '') || (key === 'DefaultFormValue' && value === -1)) return null;
  if (key === 'layoutxml' && typeof value === 'string') return sortAttributes(value);
  return clean(value);
};

let failures = 0;
const fail = (where, message) => {
  failures++;
  console.log(`ÉCART  ${where}  ${message}`);
};

function compareObjects(where, got, want) {
  for (const key of new Set([...Object.keys(got), ...Object.keys(want)])) {
    if (!(key in want)) fail(where, `${key} en trop : ${JSON.stringify(got[key]).slice(0, 120)}`);
    else if (!(key in got)) fail(where, `${key} manquant : ${JSON.stringify(want[key]).slice(0, 120)}`);
    else if (!isDeepStrictEqual(clean(got[key]), clean(want[key]))) fail(where, `${key} : ${JSON.stringify(got[key]).slice(0, 120)} ≠ ${JSON.stringify(want[key]).slice(0, 120)}`);
  }
}

const project = loadProject({ root: join(import.meta.dirname, '..', 'sandbox') });
project.tenant = project.pac?.tenant;
const dv = await connect(project, { version: '9.0' });
const catalog = await entityCatalog(dv);
const tables = process.argv.slice(2).length ? process.argv.slice(2) : expected.filter((s) => s.Type === 'NativeCDSDataSourceInfo').map((s) => s.LogicalName);

for (const table of tables) {
  const want = expected.find((s) => s.Type === 'NativeCDSDataSourceInfo' && s.LogicalName === table);
  const { source, optionSets, view } = await tableEntries(dv, table, catalog);
  const { TableDefinition: gotDef, NativeCDSDataSourceInfoNameMapping: gotMap, ...gotRest } = source;
  const { TableDefinition: wantDef, NativeCDSDataSourceInfoNameMapping: wantMap, ...wantRest } = want;
  compareObjects(`${table} source`, gotRest, Object.fromEntries(Object.entries(wantRest).filter(([k]) => !NOT_GENERATED.has(k))));

  // Fixture anonymisée : origine de l'environnement remplacée par contoso
  const [g, w] = [JSON.parse(gotDef.replace(/https:\/\/[\w-]+\.crm\d*\.dynamics\.com/g, 'https://contoso.crm12.dynamics.com')), JSON.parse(wantDef)];
  if (!isDeepStrictEqual(Object.keys(g), Object.keys(w))) fail(`${table} TableDefinition`, `clés ${Object.keys(g)} ≠ ${Object.keys(w)}`);
  for (const key of Object.keys(w)) {
    const parse = (s) => (key === 'TableName' || key === 'IconUrl' ? s : JSON.parse(s));
    if (!isDeepStrictEqual(clean(parse(g[key])), clean(parse(w[key])))) {
      fail(`${table} TableDefinition.${key}`, 'contenu différent');
    } else if (g[key].replace(/"@odata\.etag":"[^"]*",?/g, '') !== w[key].replace(/"@odata\.etag":"[^"]*",?/g, '')) {
      console.log(`info   ${table} TableDefinition.${key} : même contenu, texte différent`);
    }
  }
  compareObjects(`${table} NameMapping`, gotMap, wantMap);

  const wantSets = expected.filter((s) => s.Type === 'OptionSetInfo' && Object.values(s.OptionSetReference).some((r) => r.OptionSetReferenceEntityName === want.Name));
  for (const set of wantSets) {
    const got = optionSets.find((s) => s.Name === set.Name);
    if (!got) fail(`${table} OptionSetInfo`, `${set.Name} manquant`);
    else compareObjects(`${table} OptionSetInfo ${set.Name}`, got, set);
  }
  for (const set of optionSets) if (!wantSets.some((s) => s.Name === set.Name)) fail(`${table} OptionSetInfo`, `${set.Name} en trop`);

  compareObjects(`${table} ViewInfo`, view, expected.find((s) => s.Type === 'ViewInfo' && s.Name === view.Name) ?? {});
  console.log(`${table} : comparée (${Object.keys(gotMap).length} noms, ${optionSets.length} choix)`);
}
console.log(failures ? `${failures} écart(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
