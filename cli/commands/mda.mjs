// pp mda [plan|push] : apps model-driven décrites dans mda/*.yaml → environnement, dans la solution
import { relative } from 'node:path';
import { styleText } from 'node:util';
import { connect } from '../../core/dataverse.mjs';
import { plan, publish, readEnvironment, readSpecs, specFiles, validateApps } from '../../core/model-apps.mjs';
import { confirm } from '../../core/prompt.mjs';
import { solutionContext } from '../../core/tables.mjs';
import { validate } from '../../validators/index.mjs';

const mark = (op) => styleText({ '+': 'green', '~': 'cyan', '-': 'red' }[op], op);

export default async function mda(project, { args, yes, destructive }) {
  const [action = 'plan'] = args;
  if (!['plan', 'push'].includes(action)) throw new Error(`Action inconnue : ${action} (plan ou push)`);
  const files = specFiles(project);
  if (!files.length) throw new Error(`Aucune app dans ${relative(project.root, project.paths.mda)}/ (fichiers *.yaml).`);
  if (await validate(project, files)) throw new Error('Specs invalides : corrige les erreurs ci-dessus.');

  console.log(styleText('gray', `\nConnexion à ${project.envUrl}…`));
  const dv = await connect(project);
  const ctx = await solutionContext(dv, project.solution);
  const specs = readSpecs(files);
  console.log(styleText('gray', `Lecture de l'existant (${specs.length} app(s))…`));
  const { steps, warnings, errors, touched } = plan(specs, await readEnvironment(dv, specs, ctx), ctx, { destructive });

  console.log();
  for (const step of steps) console.log(`${mark(step.op)} ${step.label}`);
  for (const w of warnings) console.log(`${styleText('yellow', '!')} ${w}`);
  for (const e of errors) console.log(`${styleText('red', '✗')} ${e}`);
  if (!steps.length && !errors.length) console.log(styleText('green', 'Rien à faire : l\'environnement est à jour.'));
  if (errors.length) throw new Error('Plan bloqué : corrige les erreurs ci-dessus.');
  if (action !== 'push' || !steps.length) return;

  if (!yes) {
    if (!process.stdin.isTTY) throw new Error('Confirmation impossible hors terminal : relance avec --yes.');
    if (!(await confirm('\nAppliquer ces changements ?', 'n'))) return;
  }
  console.log();
  for (const [i, step] of steps.entries()) {
    process.stdout.write(`[${i + 1}/${steps.length}] ${step.label}… `);
    try {
      await step.run(dv);
    } catch (e) {
      console.log(styleText('red', 'échec'));
      throw e;
    }
    console.log(styleText('green', '✓'));
  }
  process.stdout.write('Publication… ');
  await publish(dv, touched);
  console.log(styleText('green', '✓'));

  for (const issue of await validateApps(dv, touched)) {
    const error = issue.ErrorType === 'Error';
    console.log(`${styleText(error ? 'red' : 'yellow', error ? '✗' : '!')} ${issue.Message ?? issue.DisplayName}`);
  }
}
