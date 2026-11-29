// Test du runtime de la lib (PpCanvas.Execution) sur trois apps du corpus de Pp.Canvas : les cas nommés « … (échec) »
// doivent échouer, les autres réussir ; aucune suite en erreur (OnTestSuiteComplete). Vérifie le trajet tests du
// toolkit (hôte JSON + TestRunner/TestLoader de la lib, qui lit tests/, les données et les réponses simulées).
// node engine/fx/runtime-test.mjs
import { join } from 'node:path';
import { fixturesDir } from '../../core/fixtures.mjs';
import { runTests } from './index.mjs';

const apps = join(await fixturesDir(), 'apps');
let failures = 0;
for (const app of ['Connecteurs', 'Donnees', 'Runtime']) {
  console.log(app);
  const results = runTests({ dir: join(apps, app) });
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
