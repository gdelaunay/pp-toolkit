// Test du runtime sur les apps de fixtures/apps : les cas nommés « … (échec) » doivent échouer, les autres réussir ;
// aucune suite en erreur (OnTestSuiteComplete).
// node engine/fx/runtime-test.mjs
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { testData } from '../../core/canvas-test-data.mjs';
import { declaredAppTests, declaredRuntime, declaredTests } from '../../core/canvas-tests.mjs';
import { AppModel } from '../../validators/pa-formulas/model.mjs';
import { runTests } from './index.mjs';

const apps = join(import.meta.dirname, 'fixtures', 'apps');
let failures = 0;
for (const app of readdirSync(apps)) {
  const dir = join(apps, app);
  console.log(app);
  const suites = declaredTests(dir).map(({ suite }) => ({
    id: suite.Suite, name: suite.Suite,
    cases: suite.Cases.map((c) => ({ id: c.Name, name: c.Name, steps: c.Steps.map((s) => ({ formula: s.Formula })) })),
  }));
  const model = AppModel.load(dir, { runtime: true });
  const results = runTests({
    app: model.toJSON(), properties: declaredAppTests(dir), suites, data: testData(dir, model.dataSources), ...declaredRuntime(dir),
  });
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
