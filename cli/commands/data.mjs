// pp data [plan|push|pull|query] : enregistrements de data/*.yaml et data/*.csv ↔ environnement (--env)
import { relative } from 'node:path';
import { styleText } from 'node:util';
import { connect } from '../../core/dataverse.mjs';
import { dataFiles, plan, push, readDataFile } from '../../core/data.mjs';
import { formatTable, pullFile, readRecords } from '../../core/data-pull.mjs';
import { solutionContext } from '../../core/tables.mjs';
import { validate } from '../../validators/index.mjs';
import { confirmWrite, mark, seconds } from '../apply.mjs';
import { tr } from '../../core/i18n.mjs';

async function connectTo(project) {
  console.log(styleText('gray', tr`\nConnexion à ${project.envUrl}…`));
  const dv = await connect(project);
  return { dv, ctx: await solutionContext(dv, project.solution) };
}

function show(project, { summary, warnings, errors }) {
  const name = (file) => relative(project.root, file).replace(/\\/g, '/');
  for (const { file, table, lines, unchanged } of summary) {
    console.log(`\n${table} ${styleText('gray', `(${name(file)})`)}`);
    for (const line of lines) console.log(`  ${mark(line.op)} ${line.label}  ${styleText('gray', line.detail)}`);
    if (unchanged) console.log(styleText('gray', tr`  = ${unchanged} inchangé(s)`));
  }
  for (const w of warnings) console.log(`${styleText('yellow', '!')} ${name(w.file)} : ${w.message}`);
  for (const e of errors) console.log(`${styleText('red', '✗')} ${name(e.file)} : ${e.message}`);
  const lines = summary.flatMap((s) => s.lines);
  const count = (op) => lines.filter((l) => l.op === op).length;
  if (!lines.length && !errors.length) console.log(styleText('green', tr`\nRien à faire : l'environnement est à jour.`));
  else console.log(tr`\n${count('+')} ajout(s), ${count('~')} modification(s), ${count('-') ? tr`${count('-')} suppression(s), ` : ''}${warnings.length} avertissement(s), ${errors.length} erreur(s).`);
}

async function planData(project, args, { yes, destructive }, write) {
  const files = dataFiles(project, args);
  if (!files.length) throw new Error(tr`Aucune donnée dans ${relative(project.root, project.paths.data) || '.'}/ (fichiers *.yaml ou *.csv). \`pp data pull <table>\` en génère depuis l'environnement.`);
  if (await validate(project, files)) throw new Error(tr`Données invalides : corrige les erreurs ci-dessus.`);
  const { dv, ctx } = await connectTo(project);
  console.log(styleText('gray', tr`Lecture de l'existant (${files.length} fichier(s))…`));
  const result = await plan(dv, files.map(readDataFile), ctx, { destructive });
  show(project, result);
  if (result.errors.length) throw new Error(tr`Plan bloqué : corrige les erreurs ci-dessus.`);
  if (!write || !result.phases.length) return;

  const removals = result.summary.flatMap((s) => s.lines).filter((l) => l.op === '-').length;
  if (!yes && removals) console.log(styleText('red', tr`\n${removals} suppression(s) dans ${project.envUrl} (${project.env}), cascades comprises : définitives.`));
  if (!(await confirmWrite(project, tr`\nÉcrire ces données dans ${project.envUrl} (${project.env}) ?`, { yes, strict: removals > 0 }))) return;
  const total = result.phases.flat().length;
  const start = Date.now();
  let done = 0;
  try {
    await push(dv, result.phases, () => process.stdout.write(tr`\r${++done}/${total} requête(s)…`));
  } catch (e) {
    console.log();
    throw new Error(tr`${e.message}\nCe qui a été écrit le reste : corrige puis relance \`pp data push\`, seuls les écarts restants seront envoyés.`);
  }
  console.log(styleText('green', tr`\r${done}/${total} requête(s) en ${seconds(start)}.`));
}

// Lookups écartés par readRecords (table visée absente de l'environnement)
function warnSkipped({ skipped }) {
  for (const c of skipped) console.log(styleText('yellow', tr`Colonne ${c.logicalName} ignorée : table visée '${c.target}' introuvable dans l'environnement.`));
}

async function pullData(project, [table], options) {
  if (!table) throw new Error(tr`Usage : pp data pull <table> [--filter <odata>] [--top N] [--columns a,b] [--csv]`);
  const { dv, ctx } = await connectTo(project);
  const result = await readRecords(dv, ctx, table, query(options));
  warnSkipped(result);
  const file = pullFile(project, ctx, result, options);
  console.log(tr`${result.rows.length} enregistrement(s) écrit(s) dans ${relative(project.root, file)}${result.more ? styleText('yellow', tr` (limité à --top ${options.top})`) : ''}.`);
  if (/\.ya?ml$/.test(file) && await validate(project, [file])) throw new Error(tr`Fichier écrit invalide : corrige les erreurs ci-dessus.`);
}

async function queryData(project, [table], options) {
  if (!table) throw new Error(tr`Usage : pp data query <table> [--filter <odata>] [--top N] [--columns a,b]`);
  const { dv, ctx } = await connectTo(project);
  const result = await readRecords(dv, ctx, table, { ...query(options), top: options.top ?? 20 });
  warnSkipped(result);
  console.log();
  console.log(formatTable(result));
  console.log(styleText('gray', tr`\n${result.rows.length} enregistrement(s)${result.more ? tr` (d'autres suivent : --top, --filter)` : ''}`));
}

const query = ({ filter, top, columns }) => ({ filter, top, columns: columns?.split(',').map((c) => c.trim()).filter(Boolean) });

export const online = true;

export default async function data(project, { args, ...options }) {
  const [action = 'plan', ...rest] = args;
  switch (action) {
    case 'plan': return planData(project, rest, options, false);
    case 'push': return planData(project, rest, options, true);
    case 'pull': return pullData(project, rest, options);
    case 'query': return queryData(project, rest, options);
    // pp data data/Projet.yaml : plan limité à ce fichier
    default:
      if (/\.(ya?ml|csv)$/i.test(action)) return planData(project, args, options, false);
      throw new Error(tr`Action inconnue : ${action} (plan, push, pull ou query)`);
  }
}
