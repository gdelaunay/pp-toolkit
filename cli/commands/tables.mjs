// pp tables [plan|apply] : crée ou met à jour dans l'environnement, directement dans la solution, les tables décrites dans tables/*.yaml.
// Ensuite, `pp pull` ramène les tables dans solutions/.
import { relative } from 'node:path';
import { styleText } from 'node:util';
import { connect } from '../../core/dataverse.mjs';
import { confirm } from '../../core/prompt.mjs';
import { plan, publish, resolveSpecs, solutionContext, specFiles } from '../../core/tables.mjs';
import { validate } from '../../validators/index.mjs';

const seconds = (start) => `${((Date.now() - start) / 1000).toFixed(1)} s`;

async function prepare(project) {
  const files = specFiles(project);
  if (!files.length) throw new Error(`Aucune spec dans ${relative(project.root, project.paths.tables) || '.'}/ (fichiers *.yaml).`);
  if (await validate(project, files)) throw new Error('Specs invalides : corrige les erreurs ci-dessus.');

  console.log(styleText('gray', `\nConnexion à ${project.envUrl}…`));
  const dv = await connect(project);
  const ctx = await solutionContext(dv, project.solution);
  console.log(styleText('gray', `Solution ${ctx.solution}, préfixe ${ctx.prefix}, options ${ctx.optionPrefix}xxxx, langue ${ctx.language}`));

  const model = resolveSpecs(files, ctx);
  console.log(styleText('gray', `Lecture de l'existant (${model.tables.length} table(s), ${model.optionSets.length} choix global(aux))…`));
  return { dv, ctx, result: await plan(dv, model, ctx) };
}

function show({ steps, warnings, errors }) {
  console.log();
  for (const step of steps) console.log(`${styleText(step.op === '+' ? 'green' : 'cyan', step.op)} ${step.kind.padEnd(12)} ${step.label}`);
  for (const w of warnings) console.log(`${styleText('yellow', '!')} ${w}`);
  for (const e of errors) console.log(`${styleText('red', '✗')} ${e}`);
  const created = steps.filter((s) => s.op === '+').length;
  if (!steps.length && !errors.length) console.log(styleText('green', 'Rien à faire : l\'environnement est à jour.'));
  else console.log(`\n${created} à créer, ${steps.length - created} à modifier, ${warnings.length} avertissement(s), ${errors.length} erreur(s).`);
}

async function apply(dv, { steps, touched }, { yes }) {
  if (!yes) {
    if (!process.stdin.isTTY) throw new Error('Confirmation impossible hors terminal : relance avec --yes.');
    if (!(await confirm('\nAppliquer ces changements ?', 'n'))) return;
  }
  console.log();
  const total = Date.now();
  for (const [i, step] of steps.entries()) {
    const start = Date.now();
    process.stdout.write(`[${i + 1}/${steps.length}] ${step.kind} ${step.label}… `);
    try {
      await step.run(dv);
    } catch (e) {
      console.log(styleText('red', 'échec'));
      throw new Error(`${e.message}\nLes éléments déjà créés le restent : corrige puis relance \`pp tables apply\`, ils seront ignorés.`);
    }
    console.log(styleText('green', `✓ ${seconds(start)}`));
  }
  process.stdout.write('Publication… ');
  const start = Date.now();
  await publish(dv, touched);
  console.log(styleText('green', `✓ ${seconds(start)}`));
  console.log(styleText('green', `\nTerminé en ${seconds(total)}.`) + ' Lance `pp pull` pour récupérer les tables dans la solution locale.');
}

export default async function tables(project, { args, yes }) {
  const [action = 'plan'] = args;
  if (!['plan', 'apply'].includes(action)) throw new Error(`Action inconnue : ${action} (plan ou apply)`);

  const { dv, result } = await prepare(project);
  show(result);
  if (result.errors.length) throw new Error('Plan bloqué : corrige les erreurs ci-dessus.');
  if (action === 'apply' && result.steps.length) await apply(dv, result, { yes });
}
