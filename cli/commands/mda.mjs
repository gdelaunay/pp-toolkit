// pp mda [plan|push] : apps model-driven décrites dans mda/*.yaml → environnement, dans la solution
import { relative } from 'node:path';
import { styleText } from 'node:util';
import { connect } from '../../core/dataverse.mjs';
import { plan, publish, readEnvironment, readSpecs, specFiles, validateApps } from '../../core/model-apps.mjs';
import { solutionContext } from '../../core/tables.mjs';
import { validate } from '../../validators/index.mjs';
import { applyPlan, showPlan } from '../apply.mjs';
import { tr } from '../../core/i18n.mjs';

export const online = true;

export default async function mda(project, { args, yes, destructive }) {
  const [action = 'plan'] = args;
  if (!['plan', 'push'].includes(action)) throw new Error(tr`Action inconnue : ${action} (plan ou push)`);
  const files = specFiles(project);
  if (!files.length) throw new Error(tr`Aucune app dans ${relative(project.root, project.paths.mda)}/ (fichiers *.yaml).`);
  if (await validate(project, files)) throw new Error(tr`Specs invalides : corrige les erreurs ci-dessus.`);

  console.log(styleText('gray', tr`\nConnexion à ${project.envUrl}…`));
  const dv = await connect(project);
  const ctx = await solutionContext(dv, project.solution);
  const specs = readSpecs(files);
  console.log(styleText('gray', tr`Lecture de l'existant (${specs.length} app(s))…`));
  const { steps, warnings, errors, touched } = plan(specs, await readEnvironment(dv, specs, ctx), ctx, { destructive });

  showPlan({ steps, warnings, errors });
  if (action !== 'push' || !steps.length) return;

  if (!(await applyPlan(project, dv, steps, { yes }))) return;
  process.stdout.write(tr`Publication… `);
  await publish(dv, touched);
  console.log(styleText('green', '✓'));

  for (const issue of await validateApps(dv, touched)) {
    const error = issue.ErrorType === 'Error';
    console.log(`${styleText(error ? 'red' : 'yellow', error ? '✗' : '!')} ${issue.Message ?? issue.DisplayName}`);
  }
}
