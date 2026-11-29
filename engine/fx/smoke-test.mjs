// Test de fumée du moteur : canari rapide de Pp.Canvas (internes ouverts à PpFx : AppLoader, AppTypes.Bind) et du
// hôte JSON. À lancer après une montée de version de la lib ou du fork Power Fx (voir docs/fr/powerfx.md) : il
// échoue bruyamment si le moteur ne répond plus comme attendu, avant même les tests de non-régression sur fixtures.
// App minimale posée en temporaire (Src/, tests/), scannée par Rules comme une app réelle.
// node engine/fx/smoke-test.mjs
import { deepStrictEqual } from 'node:assert';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkApps, runTests } from './index.mjs';
import { Rules } from '../../validators/pa-formulas/model.mjs';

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

// App minimale : App + un écran + deux Label (une formule valide, un nom inconnu), une suite de tests Assert
const dir = mkdtempSync(join(tmpdir(), 'smoke-'));
mkdirSync(join(dir, 'Src'), { recursive: true });
mkdirSync(join(dir, 'tests'), { recursive: true });
try {
  writeFileSync(join(dir, 'Src', 'App.pa.yaml'), 'App:\n  Properties: {}\n');
  writeFileSync(join(dir, 'Src', 'Ecran.pa.yaml'), `Screens:
  Ecran:
    Properties: {}
    Children:
      - lbl:
          Control: Label@2.5.1
          Properties:
            Text: ="ok"
      - lbl2:
          Control: Label@2.5.1
          Properties:
            Text: =NomInconnu
`);
  writeFileSync(join(dir, 'tests', 'verif.yaml'), `Suite: verif
Cases:
  - Name: assert vrai
    Steps:
      - Assert(1 + 1 = 2, "arith")
  - Name: assert faux (échec)
    Steps:
      - Assert(1 + 1 = 3, "arith")
`);

  const rules = Rules.load(dir);
  const ok = [...rules.rules].find(([, r]) => r.owner === 'lbl' && r.property === 'Text')[0];
  const inconnu = [...rules.rules].find(([, r]) => r.owner === 'lbl2' && r.property === 'Text')[0];

  check('typage : le moteur répond sans erreur', () => {
    const [res] = checkApps([{ dir, rules: rules.toJSON() }]);
    if (res.error) throw new Error(`moteur en erreur : ${res.error}`);
    deepStrictEqual(res.diagnostics.filter((d) => d.rule === ok), []);
  });

  check('typage : un nom inconnu est détecté (ErrInvalidName)', () => {
    const [res] = checkApps([{ dir, rules: rules.toJSON() }]);
    const codes = res.diagnostics.filter((d) => d.rule === inconnu).map((d) => d.code);
    if (!codes.includes('ErrInvalidName')) throw new Error(`attendu ErrInvalidName, obtenu ${JSON.stringify(codes)}`);
  });

  check('runtime : Assert vrai passe, Assert faux échoue', () => {
    const report = runTests({ dir });
    if (report[0].error) throw new Error(`suite en erreur : ${report[0].error}`);
    deepStrictEqual(report[0].cases.map((c) => c.status), ['passed', 'failed']);
  });
} finally {
  rmSync(dir, { recursive: true, force: true });
}

console.log(failures ? `${failures} échec(s)` : 'OK');
process.exitCode = failures ? 1 : 0;
