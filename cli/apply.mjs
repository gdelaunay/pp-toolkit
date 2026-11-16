// Commun aux commandes plan / push : affichage du plan, confirmation de l'écriture dans l'environnement, exécution des étapes
import { styleText } from 'node:util';
import { confirm, confirmApply } from '../core/prompt.mjs';
import { tr } from '../core/i18n.mjs';

export const mark = (op) => styleText({ '+': 'green', '~': 'cyan', '-': 'red' }[op], op);
export const seconds = (start) => `${((Date.now() - start) / 1000).toFixed(1)} s`;

// Étapes, avertissements et erreurs d'un plan ; un plan en erreur bloque la suite
export function showPlan({ steps, warnings, errors }, { label = (step) => step.label, upToDate = tr`Rien à faire : l'environnement est à jour.` } = {}) {
  console.log();
  for (const step of steps) console.log(`${mark(step.op)} ${label(step)}`);
  for (const w of warnings) console.log(`${styleText('yellow', '!')} ${w}`);
  for (const e of errors) console.log(`${styleText('red', '✗')} ${e}`);
  if (!steps.length && !errors.length) console.log(styleText('green', upToDate));
  if (errors.length) throw new Error(tr`Plan bloqué : corrige les erreurs ci-dessus.`);
}

// Confirmation d'une écriture dans l'environnement ; --yes passe outre. Hors de dev, la cible est rappelée, et une
// écriture stricte (suppressions, import de la solution) se confirme toujours à la main, --yes ou non.
export async function confirmWrite(project, question, { yes, strict } = {}) {
  if (project.env === 'dev') return confirmApply(question, { yes });
  console.log(styleText('yellow', tr`\nCible : environnement '${project.env}' (${project.envUrl}), pas dev.`));
  if (!strict) return confirmApply(question, { yes });
  if (!process.stdin.isTTY) throw new Error(tr`Hors de dev, cette écriture se confirme dans un terminal${yes ? tr` (--yes refusé)` : ''}.`);
  if (yes) console.log(styleText('yellow', tr`--yes ignoré hors de dev.`));
  return confirm(question, 'n');
}

// Applique les étapes d'un plan après confirmation. Renvoie false si l'utilisateur refuse.
// hint : ajouté au message d'une étape en échec (ce qui reste fait, comment reprendre)
export async function applyPlan(project, dv, steps, { yes, label = (step) => step.label, hint } = {}) {
  const strict = steps.some((s) => s.op === '-');
  if (!(await confirmWrite(project, tr`\nAppliquer ces changements ?`, { yes, strict }))) return false;
  console.log();
  for (const [i, step] of steps.entries()) {
    const start = Date.now();
    process.stdout.write(`[${i + 1}/${steps.length}] ${label(step)}… `);
    let result;
    try {
      result = await step.run(dv);
    } catch (e) {
      console.log(styleText('red', tr`échec`));
      throw hint ? new Error(`${e.message}\n${hint}`) : e;
    }
    console.log(styleText('green', `✓ ${seconds(start)}`));
    if (result?.note) console.log(`  ${styleText('yellow', '!')} ${result.note}`);
  }
  return true;
}
