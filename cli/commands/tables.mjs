// pp tables [plan|apply|pull] : tables décrites dans tables/*.yaml ↔ environnement, directement dans la solution.
// plan / apply : YAML → environnement. pull : environnement → YAML. Ensuite, `pp pull` ramène les tables dans solutions/.
import { relative } from 'node:path';
import { styleText } from 'node:util';
import { connect } from '../../core/dataverse.mjs';
import { confirm } from '../../core/prompt.mjs';
import { plan, publish, readSpecs, resolveSpecs, solutionContext, specFiles } from '../../core/tables.mjs';
import { pull } from '../../core/tables-pull.mjs';
import { validate } from '../../validators/index.mjs';
import { refreshApps } from './apps.mjs';

const seconds = (start) => `${((Date.now() - start) / 1000).toFixed(1)} s`;
const mark = (op) => styleText({ '+': 'green', '~': 'cyan', '-': 'red' }[op], op);

async function connectTo(project) {
  console.log(styleText('gray', `\nConnexion à ${project.envUrl}…`));
  const dv = await connect(project);
  const ctx = await solutionContext(dv, project.solution);
  console.log(styleText('gray', `Solution ${ctx.solution}, préfixe ${ctx.prefix}, options ${ctx.optionPrefix}xxxx, langue ${ctx.language}`));
  return { dv, ctx };
}

async function validated(project, files) {
  if (files.length && await validate(project, files)) throw new Error('Specs invalides : corrige les erreurs ci-dessus.');
}

async function prepare(project) {
  const files = specFiles(project);
  if (!files.length) throw new Error(`Aucune spec dans ${relative(project.root, project.paths.tables) || '.'}/ (fichiers *.yaml). \`pp tables pull <table>\` en génère une depuis l'environnement.`);
  await validated(project, files);
  const { dv, ctx } = await connectTo(project);
  const model = resolveSpecs(readSpecs(files), ctx);
  console.log(styleText('gray', `Lecture de l'existant (${model.tables.length} table(s), ${model.optionSets.length} choix global(aux))…`));
  return { dv, ctx, result: await plan(dv, model, ctx) };
}

function show({ steps, warnings, errors }) {
  console.log();
  for (const step of steps) console.log(`${mark(step.op)} ${step.kind.padEnd(12)} ${step.label}`);
  for (const w of warnings) console.log(`${styleText('yellow', '!')} ${w}`);
  for (const e of errors) console.log(`${styleText('red', '✗')} ${e}`);
  const created = steps.filter((s) => s.op === '+').length;
  if (!steps.length && !errors.length) console.log(styleText('green', 'Rien à faire : l\'environnement est à jour.'));
  else console.log(`\n${created} à créer, ${steps.length - created} à modifier, ${warnings.length} avertissement(s), ${errors.length} erreur(s).`);
  // Un écart peut venir du YAML (à appliquer) ou du maker (à récupérer) : rien ne permet de le savoir
  if (steps.some((s) => s.op === '~') || warnings.some((w) => w.includes('absente du YAML'))) {
    console.log(styleText('gray', 'Écarts venus de modifications dans le maker ? `pp tables pull` les récupère dans le YAML au lieu de les écraser.'));
  }
}

async function apply(project, dv, { steps, touched }, { yes }) {
  if (!yes) {
    if (!process.stdin.isTTY) throw new Error('Confirmation impossible hors terminal : relance avec --yes.');
    if (!(await confirm('\nAppliquer ces changements ?', 'n'))) return;
  }
  console.log();
  const total = Date.now();
  for (const [i, step] of steps.entries()) {
    const start = Date.now();
    process.stdout.write(`[${i + 1}/${steps.length}] ${step.kind} ${step.label}… `);
    let result;
    try {
      result = await step.run(dv);
    } catch (e) {
      console.log(styleText('red', 'échec'));
      throw new Error(`${e.message}\nLes éléments déjà créés le restent : corrige puis relance \`pp tables apply\`, ils seront ignorés.`);
    }
    console.log(styleText('green', `✓ ${seconds(start)}`));
    if (result?.note) console.log(`  ${styleText('yellow', '!')} ${result.note}`);
  }
  process.stdout.write('Publication… ');
  const start = Date.now();
  await publish(dv, touched);
  console.log(styleText('green', `✓ ${seconds(start)}`));
  console.log(styleText('green', `\nTerminé en ${seconds(total)}.`) + ' Lance `pp pull` pour récupérer les tables dans la solution locale.');
}

async function pullTables(project, requested, { yes }) {
  await validated(project, specFiles(project));
  const { dv, ctx } = await connectTo(project);
  console.log(styleText('gray', 'Lecture de l\'environnement…'));
  const { changes, warnings, write } = await pull(dv, project, ctx, { requested });

  console.log();
  for (const c of changes) console.log(`${mark(c.op)} ${relative(project.root, c.file).padEnd(24)} ${c.label}`);
  for (const w of warnings) console.log(`${styleText('yellow', '!')} ${w}`);
  if (!changes.length) {
    console.log(styleText('green', 'Rien à faire : le YAML est à jour.'));
    return;
  }
  // Un élément absent de l'environnement peut aussi avoir été ajouté au YAML sans apply : confirmation avant de le retirer
  const removals = changes.filter((c) => c.op === '-').length;
  if (removals && !yes) {
    if (!process.stdin.isTTY) throw new Error('Confirmation impossible hors terminal : relance avec --yes.');
    console.log(styleText('yellow', `\n${removals} élément(s) absent(s) de l'environnement seront retirés du YAML. S'ils ont été ajoutés au YAML sans \`pp tables apply\`, ils seront perdus.`));
    if (!(await confirm('Écrire ces changements ?', 'n'))) return;
  }
  const files = write();
  console.log(`\n${changes.length} changement(s) dans ${files.length} fichier(s).`);
  // Le YAML réécrit doit rester valide : sinon le plan suivant serait bloqué
  if (await validate(project, files)) throw new Error('YAML écrit invalide : corrige les erreurs ci-dessus.');
}

export default async function tables(project, { args, yes }) {
  const [action = 'plan', ...rest] = args;
  if (!['plan', 'apply', 'pull'].includes(action)) throw new Error(`Action inconnue : ${action} (plan, apply ou pull)`);
  if (action === 'pull') return pullTables(project, rest, { yes });

  const { dv, result } = await prepare(project);
  show(result);
  if (result.errors.length) throw new Error('Plan bloqué : corrige les erreurs ci-dessus.');
  if (action === 'apply' && result.steps.length) await apply(project, dv, result, { yes });
}
