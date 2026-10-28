// Test d'or hors ligne de core/canvas-tests.mjs : à partir du format relevé dans Studio
// (reference/apptests/studio-sample.json), vérifie que pull → YAML → sync reproduit le fichier octet pour octet,
// que sync est idempotent, et qu'une modification du YAML (nouveau cas) est écrite puis ré-extraite correctement.
// node scripts/canvas-tests-roundtrip.mjs
import { copyFileSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import * as T from '../core/canvas-tests.mjs';
import { readZipEntry, upsertZipEntry } from '../core/zip.mjs';

let failures = 0;
const check = (label, ok) => {
  console.log(`${ok ? 'ok  ' : 'ECHEC'} ${label}`);
  if (!ok) failures++;
};

const dir = mkdtempSync(join(tmpdir(), 'apptest-'));
copyFileSync('templates/apps/canvas/app.msapr', join(dir, 'app.msapr'));
const msapr = join(dir, 'app.msapr');
upsertZipEntry(msapr, 'msapp/AppTests/2.json', readFileSync('reference/apptests/studio-sample.json'));

// 1. pull → YAML → sync : fichier identique au sample Studio, octet pour octet
const written = T.writeTestsYaml(dir, msapr);
for (const f of written) console.log('=== ' + basename(f) + '\n' + readFileSync(f, 'utf8').replace(/\r\n/g, '\n'));
const declared = T.declaredTests(dir);
const appProps = T.declaredAppTests(dir);
const res = T.applyTests(msapr, declared, appProps);
const after = readZipEntry(msapr, res.entry);
check('round-trip identique au sample Studio', !res.changed && Buffer.compare(after, readFileSync('reference/apptests/studio-sample.json')) === 0);

// 2. idempotence : relancer ne change rien
check('idempotent', !T.applyTests(msapr, declared, appProps).changed);

// 3. modification du YAML : nouveau cas détecté, écrit, GUID stable pour les cas existants
const f = written.find((x) => x.endsWith('suite-a.yaml'));
writeFileSync(f, readFileSync(f, 'utf8').replace('  - Id: 52b0d912', '  - Name: Cas 3\n    Steps:\n      - Trace("trois")\n  - Id: 52b0d912'));
const res2 = T.applyTests(msapr, T.declaredTests(dir), appProps);
check('changement détecté', res2.changed && res2.changes.some((l) => l.includes('Cas 3')));
const suiteA = T.readAppTests(msapr).json.TopParent.Children[0];
const ids = suiteA.Children.map((c) => c.ControlUniqueId);
check('ControlUniqueId existants conservés', ids[0] === '9' && ids[2] === '10');

// 4. ré-extraction après modification : le nouveau cas a son GUID, les descriptions recopiées par Studio disparaissent
rmSync(join(dir, 'tests'), { recursive: true });
T.writeTestsYaml(dir, msapr);
const texte = readFileSync(join(dir, 'tests', 'suite-a.yaml'), 'utf8');
check('ré-extraction du nouveau cas', texte.includes('Name: Cas 3') && texte.includes('- Id: 71e1434a-17d8-4e2a-863e-ab613d93c381'));
const res3 = T.applyTests(msapr, T.declaredTests(dir), appProps);
check('ré-extraction stable (sync ne change plus rien)', !res3.changed);

process.exit(failures ? 1 : 0);
