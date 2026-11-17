// Test hors ligne de core/canvas-export.mjs : package hors solution (manifest.json + Microsoft.PowerApps/apps/<id>/)
// node scripts/canvas-export-test.mjs
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deepStrictEqual, ok, strictEqual } from 'node:assert';
import { packageEntries, writePackage } from '../core/canvas-export.mjs';
import { ZipArchive } from '../core/zip.mjs';

let failures = 0;
const check = (label, fn) => {
  try {
    fn();
    console.log(`ok    ${label}`);
  } catch (e) {
    failures++;
    console.log(`ÉCHEC ${label} : ${e.message}`);
  }
};

const meta = readFileSync(join(import.meta.dirname, '..', 'templates', 'apps', 'canvas', 'app.meta.xml'), 'utf8')
  .replaceAll('{{name}}', 'pre_essai_abcde')
  .replace('{{displayName}}', 'Essai &amp; co')
  .replace('{{version}}', '2026-11-16T10:00:00Z')
  .replace('<ConnectionReferences>{}<', '<ConnectionReferences>{"c1":{"id":"/providers/microsoft.powerapps/apis/shared_office365users","displayName":"Office 365 Users","dataSources":["Office365Users"]}}<');
const files = { msapp: Buffer.from('msapp'), identity: Buffer.from('{}'), image: Buffer.from('png') };
const entries = new Map(packageEntries(meta, files, { creator: 'moi', environment: 'dev' }));
const manifest = JSON.parse(entries.get('manifest.json'));
const appJson = [...entries.keys()].find((k) => /^Microsoft\.PowerApps\/apps\/(\d{19})\/\1\.json$/.test(k));
const app = appJson && JSON.parse(entries.get(appJson)).appDefinitionTemplate;

check('entrées : manifest, <id>.json, document, identités, image', () => {
  ok(appJson, 'Microsoft.PowerApps/apps/<id>/<id>.json absent');
  strictEqual(entries.size, 5);
});

check('paire clé de ressource / dossier relevée sur Studio (le service refuse une autre)', () => {
  strictEqual(Object.keys(manifest.resources)[0], '83a82cd9-a612-45e3-b0e8-45e718e360e7');
  strictEqual(appJson, 'Microsoft.PowerApps/apps/5125385055328460544/5125385055328460544.json');
});

check('URIs de l\'app : chacune désigne une entrée du package', () => {
  const p = app.properties;
  for (const uri of [p.appUris.documentUri.value, p.backgroundImageUri, ...p.appUris.additionalUris.map((u) => u.value)]) {
    ok(entries.has(`Microsoft.PowerApps/apps${uri}`), uri);
  }
  ok(p.appUris.documentUri.value.endsWith('-document.msapp'));
  deepStrictEqual(entries.get(`Microsoft.PowerApps/apps${p.appUris.documentUri.value}`), files.msapp);
});

check('meta.xml repris : nom décodé, tags, versions', () => {
  strictEqual(app.properties.displayName, 'Essai & co');
  strictEqual(manifest.details.displayName, 'Essai & co');
  strictEqual(app.tags.primaryFormFactor, 'Tablet');
  strictEqual(app.properties.appVersion, '2026-11-16T10:00:00Z');
  deepStrictEqual(app.properties.createdByClientVersion, { major: 3, minor: 26102, build: 13, revision: 0, majorRevision: 0, minorRevision: 0 });
  strictEqual(app.properties.description, '');
});

check('connecteur : ressource du manifest, dont l\'app dépend et que sa référence désigne', () => {
  const [appKey, apiKey] = Object.keys(manifest.resources);
  strictEqual(manifest.resources[appKey].type, 'Microsoft.PowerApps/apps');
  deepStrictEqual(manifest.resources[appKey].dependsOn, [apiKey]);
  const api = manifest.resources[apiKey];
  strictEqual(api.name, 'shared_office365users');
  strictEqual(api.type, 'Microsoft.PowerApps/apis');
  strictEqual(app.properties.connectionReferences.c1.id, apiKey);
});

check('sans image : ni entrée ni backgroundImageUri', () => {
  const without = new Map(packageEntries(meta, { ...files, image: undefined }));
  strictEqual(without.size, 4);
  const json = JSON.parse([...without].find(([k]) => k.endsWith('.json') && k !== 'manifest.json' && !k.includes('identity'))[1]);
  strictEqual(json.appDefinitionTemplate.properties.backgroundImageUri, undefined);
});

check('writePackage : archive relue à l\'identique', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'pp-export-'));
  try {
    const file = join(tmp, 'app.zip');
    writePackage(file, [...entries]);
    const archive = ZipArchive.open(file);
    deepStrictEqual(archive.names(), [...entries.keys()]);
    for (const [name, content] of entries) deepStrictEqual(archive.read(name), content);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

if (failures) process.exit(1);
