// Test de fumée du moteur Power Fx : canari rapide des internes utilisés via Krafs.Publicizer (typage +
// interpréteur). À lancer après une montée de version ou un fork de Microsoft.PowerFx (voir docs/fr/powerfx.md,
// « Montée de version du moteur ») : il échoue bruyamment si le moteur ne répond plus comme attendu, avant
// même les tests de non-régression sur fixtures. node engine/fx/smoke-test.mjs
import { deepStrictEqual } from 'node:assert';
import { checkApps, runTests } from './index.mjs';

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

// App minimale : App + un écran + un Label avec deux formules (une valide, un nom inconnu)
const app = {
  elements: [
    { name: 'App', kind: 'app', control: 'App', props: {}, rules: [] },
    { name: 'S1', kind: 'screen', control: 'Screen', props: {}, rules: [] },
    { name: 'lbl', kind: 'control', control: 'Label', parent: 'S1', screen: 'S1', props: { Text: 'Text' }, rules: [
      { id: '0', property: 'Text', text: '"ok"', behavior: false, expected: 'Text' },
      { id: '1', property: 'Text', text: 'NomInconnu', behavior: false, expected: 'Text' },
    ] },
  ],
  enums: {}, dataSources: [], optionSets: {}, booleanOptionSets: [], powerFxV1: false,
  screens: ['S1'], connectors: [], connectorFiles: [],
};

check('typage : le moteur répond sans erreur', () => {
  const [res] = checkApps([app]);
  if (res.error) throw new Error(`moteur en erreur : ${res.error}`);
  deepStrictEqual(res.diagnostics.filter((d) => d.rule === '0'), []);
});

check('typage : un nom inconnu est détecté (ErrInvalidName)', () => {
  const [res] = checkApps([app]);
  const codes = res.diagnostics.filter((d) => d.rule === '1').map((d) => d.code);
  if (!codes.includes('ErrInvalidName')) throw new Error(`attendu ErrInvalidName, obtenu ${JSON.stringify(codes)}`);
});

check('runtime : Assert vrai passe, Assert faux échoue', () => {
  const report = runTests({
    app, properties: {},
    suites: [{ id: 's', name: 'smoke', description: null, cases: [
      { id: 'ok', name: 'ok', description: null, steps: [{ description: null, formula: 'Assert(1 + 1 = 2, "arith")' }] },
      { id: 'ko', name: 'ko (échec)', description: null, steps: [{ description: null, formula: 'Assert(1 + 1 = 3, "arith")' }] },
    ] }],
  });
  if (report[0].error) throw new Error(`suite en erreur : ${report[0].error}`);
  deepStrictEqual(report[0].cases.map((c) => c.status), ['passed', 'failed']);
});

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
