// pp tables [plan|push|pull|erd] : tables décrites dans tables/*.yaml ↔ environnement, directement dans la solution.
// plan / push : YAML → environnement. pull : environnement → YAML. Ensuite, `pp pull` ramène les tables dans solutions/.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { styleText } from 'node:util';
import { connect } from '../../core/dataverse.mjs';
import { confirm } from '../../core/prompt.mjs';
import { plan, publish, readSpecs, resolveSpecs, solutionContext, specFiles } from '../../core/tables.mjs';
import { erd } from '../../core/tables-erd.mjs';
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

async function prepare(project, { destructive }) {
  const files = specFiles(project);
  if (!files.length) throw new Error(`Aucune spec dans ${relative(project.root, project.paths.tables) || '.'}/ (fichiers *.yaml). \`pp tables pull <table>\` en génère une depuis l'environnement.`);
  await validated(project, files);
  const { dv, ctx } = await connectTo(project);
  const model = resolveSpecs(readSpecs(files), ctx);
  console.log(styleText('gray', `Lecture de l'existant (${model.tables.length} table(s), ${model.optionSets.length} choix global(aux))…`));
  return { dv, ctx, result: await plan(dv, model, ctx, { destructive }) };
}

function show({ steps, warnings, errors }) {
  console.log();
  for (const step of steps) console.log(`${mark(step.op)} ${step.kind.padEnd(12)} ${step.label}`);
  for (const w of warnings) console.log(`${styleText('yellow', '!')} ${w}`);
  for (const e of errors) console.log(`${styleText('red', '✗')} ${e}`);
  const count = (op) => steps.filter((s) => s.op === op).length;
  if (!steps.length && !errors.length) console.log(styleText('green', 'Rien à faire : l\'environnement est à jour.'));
  else console.log(`\n${count('+')} à créer, ${count('~')} à modifier, ${count('-') ? `${count('-')} à supprimer, ` : ''}${warnings.length} avertissement(s), ${errors.length} erreur(s).`);
  // Un écart peut venir du YAML (à appliquer) ou du maker (à récupérer) : rien ne permet de le savoir
  if (steps.some((s) => s.op === '~') || warnings.some((w) => w.includes('absente du YAML'))) {
    console.log(styleText('gray', 'Écarts venus de modifications dans le maker ? `pp tables pull` les récupère dans le YAML au lieu de les écraser.'));
  }
  if (warnings.some((w) => w.includes('absente du YAML') || w.includes('--destructive'))) {
    console.log(styleText('gray', 'Éléments en trop ou types à changer dans l\'environnement : `pp tables push --destructive` les supprime ou recrée (données perdues).'));
  }
}

async function pushTables(project, dv, { steps, touched }, { yes }) {
  if (!yes) {
    if (!process.stdin.isTTY) throw new Error('Confirmation impossible hors terminal : relance avec --yes.');
    const removals = steps.filter((s) => s.op === '-').length;
    if (removals) console.log(styleText('red', `\n${removals} suppression(s) : les données des colonnes supprimées ou recréées sont perdues.`));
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
      throw new Error(`${e.message}\nLes éléments déjà créés le restent : corrige puis relance \`pp tables push\`, ils seront ignorés.`);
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
  // Un élément absent de l'environnement peut aussi avoir été ajouté au YAML sans push : confirmation avant de le retirer
  const removals = changes.filter((c) => c.op === '-').length;
  if (removals && !yes) {
    if (!process.stdin.isTTY) throw new Error('Confirmation impossible hors terminal : relance avec --yes.');
    console.log(styleText('yellow', `\n${removals} élément(s) absent(s) de l'environnement seront retirés du YAML. S'ils ont été ajoutés au YAML sans \`pp tables push\`, ils seront perdus.`));
    if (!(await confirm('Écrire ces changements ?', 'n'))) return;
  }
  const files = write();
  console.log(`\n${changes.length} changement(s) dans ${files.length} fichier(s).`);
  // Le YAML réécrit doit rester valide : sinon le plan suivant serait bloqué
  if (await validate(project, files)) throw new Error('YAML écrit invalide : corrige les erreurs ci-dessus.');
}

// Hors ligne : diagramme Mermaid écrit dans tables/erd.md (erd-detailed.md), et en .html pour le lire dans un navigateur
async function diagram(project, { detailed, open }) {
  const files = specFiles(project);
  if (!files.length) throw new Error(`Aucune spec dans ${relative(project.root, project.paths.tables) || '.'}/ (fichiers *.yaml).`);
  await validated(project, files);
  const mermaid = erd(readSpecs(files), { detailed });
  const command = `pp tables erd${detailed ? ' --detailed' : ''}`;
  const name = detailed ? 'erd-detailed' : 'erd';
  const md = join(project.paths.tables, `${name}.md`);
  const html = join(project.paths.tables, `${name}.html`);
  writeFileSync(md, `# Tables\n\nGénéré par \`${command}\` depuis tables/*.yaml.\n\n\`\`\`mermaid\n${mermaid}\n\`\`\`\n`);
  writeFileSync(html, page(mermaid, command));
  console.log(`Diagramme écrit dans ${relative(project.root, md)} et ${relative(project.root, html)}.`);
  if (open) openFile(html);
}

const escape = (text) => text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

// Mermaid et la disposition ELK (plus lisible que celle par défaut) chargés depuis un CDN : il faut une connexion
const page = (mermaid, command) => `<!doctype html>
<html lang="fr">
<meta charset="utf-8">
<title>Tables</title>
<body style="margin: 2rem; font-family: 'Segoe UI', sans-serif">
<p style="color: #64748b">Généré par <code>${command}</code> depuis tables/*.yaml.</p>
<div class="mermaid">
${escape(mermaid)}
</div>
<script type="module">
  import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';
  import elk from 'https://cdn.jsdelivr.net/npm/@mermaid-js/layout-elk@0/dist/mermaid-layout-elk.esm.min.mjs';
  mermaid.registerLayoutLoaders(elk);
  mermaid.initialize({ startOnLoad: true, layout: 'elk' });
</script>
</body>
</html>
`;

function openFile(file) {
  const [cmd, ...args] = { win32: ['cmd', '/c', 'start', ''], darwin: ['open'] }[process.platform] ?? ['xdg-open'];
  spawn(cmd, [...args, file], { detached: true, stdio: 'ignore' }).unref();
}

export default async function tables(project, { args, yes, destructive, detailed, open }) {
  const [action = 'plan', ...rest] = args;
  if (!['plan', 'push', 'pull', 'erd'].includes(action)) throw new Error(`Action inconnue : ${action} (plan, push, pull ou erd)`);
  if (action === 'pull') return pullTables(project, rest, { yes });
  if (action === 'erd') return diagram(project, { detailed, open });

  const { dv, result } = await prepare(project, { destructive });
  show(result);
  if (result.errors.length) throw new Error('Plan bloqué : corrige les erreurs ci-dessus.');
  if (action === 'push' && result.steps.length) await pushTables(project, dv, result, { yes });
}
