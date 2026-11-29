// Test du runtime de la lib (PpCanvas.Execution) sur trois apps du corpus de Pp.Canvas : les cas nommés « … (échec) »
// doivent échouer, les autres réussir ; aucune suite en erreur (OnTestSuiteComplete). Vérifie le trajet tests du
// toolkit (hôte JSON + TestRunner/TestLoader de la lib, qui lit tests/, les données et les réponses simulées).
// node engine/fx/runtime-test.mjs
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fixturesDir } from '../../core/fixtures.mjs';
import { runTests } from './index.mjs';

const appsDir = join(await fixturesDir(), 'apps');
let failures = 0;
for (const app of ['Connecteurs', 'Donnees', 'Runtime']) {
  const dir = join(appsDir, app);
  if (!existsSync(dir)) { failures++; console.log(`ÉCART  ${app} : corpus attendu : ${existsSync(appsDir) ? readdirSync(appsDir).join(', ') : appsDir + ' absent'}`); continue; }
  console.log(app);
  const results = runTests({ dir });
  for (const suite of results) {
    if (suite.error) { failures++; console.log(`ÉCART  ${suite.name} : ${suite.error}`); }
    for (const c of suite.cases) {
      const expected = c.name.endsWith('(échec)') ? 'failed' : 'passed';
      if (c.status !== expected) failures++;
      console.log(`${c.status === expected ? 'ok    ' : 'ÉCART '} ${c.name} : ${c.status}${c.message ? ` (${c.step ? `étape ${c.step} : ` : ''}${c.message})` : ''}`);
    }
  }
}
console.log(failures ? `${failures} écart(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
