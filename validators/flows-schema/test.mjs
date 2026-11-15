// Tests de flows-schema : parser d'expressions (cas tordus), puis diagnostics des fixtures comparés à expected.txt.
// node validators/flows-schema/test.mjs [-u : réécrit expected.txt]
import { readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { walk } from '../../core/fs.mjs';
import { parseTemplate } from '../../core/wdl/expression.mjs';
import validator from './index.mjs';

let failures = 0;
const check = (label, ok, detail) => {
  if (!ok) { failures++; console.log(`ÉCHEC  ${label}${detail ? ` : ${detail}` : ''}`); }
};

const parsed = (s) => JSON.stringify(parseTemplate(s));
check('@@ littéral', parsed('@@a') === JSON.stringify({ type: 'string', value: '@a' }));
check("'' échappé", parseTemplate("@concat('l''a')").args[0].value === "l'a");
check('pas une expression', parseTemplate('mail@exemple.fr') === null);
check('déréférencements sûrs', parseTemplate("@triggerBody()?['a']?['b']?.c[0]").dereferences.length === 4);
const interp = parseTemplate("a @{concat('}', 'b')} @{utcNow()}");
check('interpolation', interp.type === 'interpolation' && interp.segments.filter((s) => s.type === 'function').length === 2, JSON.stringify(interp));
check('position dans la chaîne', parseTemplate("x @{utcNow()}").segments[1].start === 4);
for (const bad of ["@concat('a'", '@foo(', "@concat('a')?", "@{x"]) {
  let threw = false;
  try { parseTemplate(bad); } catch { threw = true; }
  check(`erreur attendue : ${bad}`, threw);
}

const root = join(import.meta.dirname, 'fixtures');
// Fiches réduites aux opérations des fixtures : celles de reference/ ne sont pas versionnées
process.env.PP_CONNECTORS_DIR = join(root, 'connectors');
const project = { paths: { connections: join(root, 'connections.yaml') } };
const files = walk(root).filter(validator.match);
const got = validator.run(files, { project })
  .map((d) => `${basename(d.file).replace(/-[0-9A-F-]{36}\.json$/i, '')}:${d.line}:${d.col} ${d.severity} ${d.rule} ${d.message}`)
  .sort()
  .join('\n') + '\n';
const expectedFile = join(import.meta.dirname, 'expected.txt');
if (process.argv.includes('-u')) writeFileSync(expectedFile, got);
// Fins de ligne normalisées : le fichier est en LF dans le dépôt, mais un checkout avec
// core.autocrlf=true (défaut sur Windows) le donne en CRLF
const expected = readFileSync(expectedFile, 'utf8').replace(/\r\n/g, '\n');
check('diagnostics des fixtures (expected.txt)', got === expected, `\n--- attendu\n${expected}--- obtenu\n${got}`);

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
