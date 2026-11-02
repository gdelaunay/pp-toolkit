// Test du runtime sur l'app fixtures/apps/Runtime : les cas nommés « … (échec) » doivent échouer, les autres réussir ;
// aucune suite en erreur (OnTestSuiteComplete).
// node engine/fx/runtime-test.mjs
import { join } from 'node:path';
import { declaredAppTests, declaredTests } from '../../core/canvas-tests.mjs';
import { AppModel } from '../../validators/pa-formulas/model.mjs';
import { runTests } from './index.mjs';

const dir = join(import.meta.dirname, 'fixtures', 'apps', 'Runtime');
const suites = declaredTests(dir).map(({ suite }) => ({
  id: suite.Suite, name: suite.Suite,
  cases: suite.Cases.map((c) => ({ id: c.Name, name: c.Name, steps: c.Steps.map((s) => ({ formula: s.Formula })) })),
}));
let failures = 0;
for (const suite of runTests({ app: AppModel.load(dir, { runtime: true }).toJSON(), properties: declaredAppTests(dir), suites })) {
  if (suite.error) { failures++; console.log(`ÉCART  ${suite.name} : ${suite.error}`); }
  for (const c of suite.cases) {
    const expected = c.name.endsWith('(échec)') ? 'failed' : 'passed';
    if (c.status !== expected) failures++;
    console.log(`${c.status === expected ? 'ok    ' : 'ÉCART '} ${c.name} : ${c.status}${c.message ? ` (${c.step ? `étape ${c.step} : ` : ''}${c.message})` : ''}`);
  }
}
console.log(failures ? `${failures} écart(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
