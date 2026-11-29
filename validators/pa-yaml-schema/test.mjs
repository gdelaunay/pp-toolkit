// Test de fumée : le schéma officiel pa.yaml accepte le corpus de fixtures de Pp.Canvas (paquet de contenu
// Pp.Canvas.Fixtures, cache utilisateur) — et le verrouille : une source qui casse le schéma échoue ici.
// node validators/pa-yaml-schema/test.mjs
import { join } from 'node:path';
import { deepStrictEqual } from 'node:assert';
import { walk } from '../../core/fs.mjs';
import { fixturesDir } from '../../core/fixtures.mjs';
import validator from './index.mjs';

const dir = await fixturesDir();
const files = walk(join(dir, 'apps')).filter(validator.match);
const BACKSLASH = String.fromCharCode(92);
const rel = (f) => f.slice(dir.length + 1).split(BACKSLASH).join('/');
const run = validator.run(files).map((d) => ({ ...d, at: `${rel(d.file)}:${d.line}` }));

let failures = 0;
const check = (label, fn) => {
  try { fn(); console.log(`ok    ${label}`); }
  catch (e) { failures++; console.log(`ÉCHEC ${label} : ${e.message}`); }
};

check(`${files.length} sources canvas conformes au schéma officiel`, () => deepStrictEqual(run, []));

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
