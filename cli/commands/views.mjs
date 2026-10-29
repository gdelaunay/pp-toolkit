// pp views [plan|push] : vues décrites dans views/*.yaml → environnement, dans la solution (traitement commun avec pp forms)
import { relative } from 'node:path';
import { styleText } from 'node:util';
import { connect } from '../../core/dataverse.mjs';
import { confirm } from '../../core/prompt.mjs';
import { solutionContext } from '../../core/tables.mjs';
import { plan, publish, readEnvironment, readSpecs, specFiles } from '../../core/views-forms.mjs';
import { validate } from '../../validators/index.mjs';

const mark = (op) => styleText({ '+': 'green', '~': 'cyan', '-': 'red' }[op], op);

// kind : 'views' ou 'forms'
export async function run(kind, project, { args, yes, destructive }) {
  const [action = 'plan'] = args;
  if (!['plan', 'push'].includes(action)) throw new Error(`Action inconnue : ${action} (plan ou push)`);
  const files = specFiles(project, kind);
  if (!files.length) throw new Error(`Aucune spec dans ${relative(project.root, project.paths[kind])}/ (fichiers *.yaml).`);
  if (await validate(project, files)) throw new Error('Specs invalides : corrige les erreurs ci-dessus.');

  console.log(styleText('gray', `\nConnexion à ${project.envUrl}…`));
  const dv = await connect(project);
  const ctx = await solutionContext(dv, project.solution);
  const specs = readSpecs(files);
  console.log(styleText('gray', `Lecture de l'existant (${specs.length} table(s))…`));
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
}

export default (project, options) => run('views', project, options);
