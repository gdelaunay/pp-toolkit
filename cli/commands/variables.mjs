// pp variables [plan|push|pull] : variables d'environnement de variables.yaml ↔ solution et valeurs de l'environnement ciblé
import { existsSync } from 'node:fs';
import { relative } from 'node:path';
import { styleText } from 'node:util';
import { connect } from '../../core/dataverse.mjs';
import { confirmApply } from '../../core/prompt.mjs';
import { solutionContext } from '../../core/tables.mjs';
import { schemaErrors } from '../../core/yaml-schema.mjs';
import { envVariables, plan, pull, readSpec, resolveSpec } from '../../core/variables.mjs';
import { validate } from '../../validators/index.mjs';
import { applyPlan, mark, showPlan } from '../apply.mjs';
import { tr } from '../../core/i18n.mjs';

async function prepare(project) {
  if (existsSync(project.paths.variables) && await validate(project, [project.paths.variables])) {
    throw new Error(tr`variables.yaml invalide : corrige les erreurs ci-dessus.`);
  }
  console.log(styleText('gray', tr`\nConnexion à ${project.envUrl}…`));
  const dv = await connect(project);
  const ctx = await solutionContext(dv, project.solution);
  const env = await envVariables(dv, ctx.solution);
  return { dv, ctx, env, model: resolveSpec(readSpec(project), ctx) };
}

async function planOrPush(project, { push, yes, destructive }) {
  const { dv, ctx, env, model } = await prepare(project);
  const result = plan(model, env, ctx, { destructive });
  showPlan(result, { label: (step) => tr`variable ${step.label}`, upToDate: tr`Variables à jour.` });
  if (push && result.steps.length) await applyPlan(project, dv, result.steps, { yes });
}

async function pullVars(project, { yes }) {
  const { ctx, env } = await prepare(project);
  const { changes, skipped, data, write } = pull(project, env, ctx);
  console.log();
  for (const c of changes) console.log(`${mark(c.op)} ${c.label}`);
  for (const s of skipped) console.log(tr`${styleText('yellow', '!')} ${s} : type source de données, non géré`);
  if (!changes.length) return console.log(styleText('green', tr`Rien à faire : variables.yaml est à jour.`));
  const removals = changes.filter((c) => c.op === '-').length;
  if (removals && !yes) {
    console.log(styleText('yellow', tr`\n${removals} variable(s) absente(s) de la solution seront retirées du YAML. Si elles y ont été ajoutées sans \`pp variables push\`, elles seront perdues.`));
    if (!(await confirmApply(tr`Écrire ces changements ?`, { yes }))) return;
  }
  const invalid = schemaErrors('variables', data);
  if (invalid.length) throw new Error(tr`YAML produit invalide, rien n'est écrit :\n${invalid.join('\n')}`);
  write();
  console.log(tr`\n${changes.length} changement(s) dans ${relative(project.root, project.paths.variables)}.`);
}

export const online = true;

export default async function variables(project, { args, yes, destructive }) {
  const [action = 'plan'] = args;
  if (action === 'pull') return pullVars(project, { yes });
  if (!['plan', 'push'].includes(action)) throw new Error(tr`Action inconnue : ${action} (plan, push ou pull)`);
  return planOrPush(project, { push: action === 'push', yes, destructive });
}
