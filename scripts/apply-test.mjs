// Test hors ligne de cli/apply.mjs : confirmation des écritures selon l'environnement visé (--yes refusé hors de dev
// pour les suppressions et l'import), exécution des étapes d'un plan. Entrée standard hors terminal.
// node scripts/apply-test.mjs
import { deepStrictEqual, rejects } from 'node:assert';
import { applyPlan, confirmWrite } from '../cli/apply.mjs';

let failures = 0;
const check = async (label, fn) => {
  try {
    await fn();
    console.log(`ok    ${label}`);
  } catch (e) {
    failures++;
    console.log(`ÉCHEC ${label} : ${e.message}`);
  }
};

const project = (env) => ({ env, envUrl: `https://${env}.crm4.dynamics.com/` });
const steps = (...ops) => ops.map((op, i) => ({ op, label: `étape ${i}`, run: async (dv) => dv.push(i) }));

await check('dev : --yes vaut confirmation, même pour une suppression', async () => {
  deepStrictEqual(await confirmWrite(project('dev'), 'Q ?', { yes: true, strict: true }), true);
});

await check('dev : sans --yes, hors terminal, erreur', async () => {
  await rejects(confirmWrite(project('dev'), 'Q ?', { strict: true }), /relance avec --yes/);
});

await check('hors de dev : --yes accepté pour une écriture sans suppression', async () => {
  deepStrictEqual(await confirmWrite(project('prod'), 'Q ?', { yes: true }), true);
});

await check('hors de dev : --yes refusé pour une suppression ou un import', async () => {
  await rejects(confirmWrite(project('prod'), 'Q ?', { yes: true, strict: true }), /--yes refusé/);
});

await check('applyPlan : étapes jouées dans l\'ordre', async () => {
  const dv = [];
  deepStrictEqual(await applyPlan(project('dev'), dv, steps('+', '~', '-'), { yes: true }), true);
  deepStrictEqual(dv, [0, 1, 2]);
});

await check('applyPlan : suppression hors de dev, rien n\'est joué', async () => {
  const dv = [];
  await rejects(applyPlan(project('recette'), dv, steps('+', '-'), { yes: true }), /--yes refusé/);
  deepStrictEqual(dv, []);
});

await check('applyPlan : échec d\'une étape, suite arrêtée et conseil ajouté', async () => {
  const dv = [];
  const failing = [...steps('+'), { op: '+', label: 'casse', run: async () => { throw new Error('HTTP 400'); } }, ...steps('+')];
  await rejects(applyPlan(project('dev'), dv, failing, { yes: true, hint: 'Relance.' }), /HTTP 400\nRelance\./);
  deepStrictEqual(dv, [0]);
});

if (failures) process.exit(1);
