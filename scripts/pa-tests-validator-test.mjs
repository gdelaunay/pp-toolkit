// Test hors ligne du validateur pa-tests sur une app fictive construite depuis le sample Studio :
// état synchronisé (rien), YAML modifié sans sync, propriété inconnue, GUID dupliqué.
// node scripts/pa-tests-validator-test.mjs
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { upsertZipEntry } from '../core/zip.mjs';
import * as T from '../core/canvas-tests.mjs';
import validator from '../validators/pa-tests/index.mjs';

const root = mkdtempSync(join(tmpdir(), 'pa-tests-'));
const dir = join(root, 'apps', 'pptst_fake_ab12cd');
mkdirSync(dir, { recursive: true });
const msapr = join(dir, 'pptst_fake_ab12cd_DocumentUri.msapr');
copyFileSync('templates/apps/canvas/app.msapr', msapr);
upsertZipEntry(msapr, 'msapp/AppTests/2.json', readFileSync('reference/apptests/studio-sample.json'));
T.writeTestsYaml(dir, msapr);

const files = [msapr, ...T.testFiles(dir)];
let failures = 0;
const check = (label, expect, fn) => {
  const d = fn();
  const got = d.map((x) => `${x.rule}`).join(',');
  const ok = expect === '' ? d.length === 0 : expect.split(',').every((r) => d.some((x) => x.rule === r)) && (expect.split(',').length === new Set(d.map((x) => x.rule)).size);
  console.log(`${ok ? 'ok  ' : 'ECHEC'} ${label} → ${d.length ? d.map((x) => `${x.severity}/${x.rule}`).join(' | ') : 'RAS'}`);
  if (!ok) failures++;
};

check('synchronisé', '', () => validator.run(files));

const f = join(dir, 'tests', 'suite-a.yaml');
const original = readFileSync(f, 'utf8');
writeFileSync(f, original.replace('Suite A', 'Suite A!'));
check('YAML modifié sans sync', 'sync', () => validator.run(files));
writeFileSync(f, original);

writeFileSync(f, `${original}\nInconnu: x\n`);
check('propriété inconnue', 'declaration', () => validator.run(files));
writeFileSync(f, original);

const g = join(dir, 'tests', 'suite-b.yaml');
const originalB = readFileSync(g, 'utf8');
writeFileSync(g, originalB.replace(/Id: .*/, 'Id: e89e005b-ba17-4de2-9088-679b2e189bc7'));
check('GUID dupliqué', 'duplicate,sync', () => validator.run(files));

process.exit(failures ? 1 : 0);
