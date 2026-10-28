// pp apps [sync|add-table] : tables Dataverse des canvas apps, déclarées dans apps/<App>/datasources.yaml et écrites
// dans le .msapr comme Studio le ferait. Ensuite, pp pack / pp push ; pa-formulas les voit dès l'écriture.
import { existsSync, readdirSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { styleText } from 'node:util';
import { addTable, declaredTables, DECLARATION, entityCatalog, msaprOf, readSources, removeTable, tableEntries, tablesIn, writeDeclaration, writeSources } from '../../core/canvas-datasources.mjs';
import { connect } from '../../core/dataverse.mjs';
import { confirm } from '../../core/prompt.mjs';

function appDirs(project) {
  if (!existsSync(project.paths.apps)) return [];
  return readdirSync(project.paths.apps, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => join(project.paths.apps, e.name));
}

function appDir(project, name) {
  const dirs = appDirs(project);
  const dir = dirs.find((d) => basename(d).toLowerCase() === name.toLowerCase());
  if (!dir) throw new Error(`App inconnue : ${name} (apps/ : ${dirs.map((d) => basename(d)).join(', ') || 'aucune'})`);
  return dir;
}

// Connexion v9.0, catalogue des tables chargé une fois pour toutes les apps
async function session(project) {
  console.log(styleText('gray', `\nConnexion à ${project.envUrl}…`));
  const dv = await connect(project, { version: '9.0' });
  return { dv, catalog: await entityCatalog(dv) };
}

async function generate({ dv, catalog }, table) {
  if (!catalog.has(table)) throw new Error(`Table inconnue dans l'environnement : ${table}`);
  return tableEntries(dv, table, catalog);
}

// Met le .msapr en accord avec datasources.yaml : tables déclarées (re)générées, tables non déclarées retirées après confirmation
async function syncApp(project, ctx, dir, { yes }) {
  const msapr = msaprOf(dir);
  const declared = declaredTables(dir);
  let sources = readSources(msapr);
  const removed = tablesIn(sources).filter((t) => !declared.includes(t.logicalName.toLowerCase()));
  console.log(styleText('bold', `\n${relative(project.root, dir)}`));

  if (removed.length) {
    for (const t of removed) console.log(`${styleText('red', '-')} ${t.logicalName} (« ${t.name} »), absente de ${DECLARATION}`);
    const ok = yes || (process.stdin.isTTY && await confirm('Retirer ces tables de l\'app ?', 'n'));
    if (ok) for (const t of removed) sources = removeTable(sources, t.logicalName);
    else console.log(styleText('yellow', `Tables gardées : ajoute-les à ${DECLARATION} pour ne plus voir ce message${process.stdin.isTTY ? '' : ', ou relance avec --yes pour les retirer'}.`));
  }
  const present = new Set(tablesIn(sources).map((t) => t.logicalName));
  for (const table of declared) {
    process.stdout.write(`${present.has(table) ? styleText('cyan', '~') : styleText('green', '+')} ${table}… `);
    const entries = await generate(ctx, table);
    sources = addTable(sources, entries);
    console.log(styleText('green', `✓ « ${entries.source.Name} », ${entries.optionSets.length} choix`));
  }
  writeSources(msapr, sources);
}

async function sync(project, names, options) {
  const dirs = names.length ? names.map((n) => appDir(project, n)) : appDirs(project).filter((d) => existsSync(join(d, DECLARATION)));
  if (!dirs.length) throw new Error(`Aucune app avec ${DECLARATION} : \`pp apps add-table <App> <table…>\` en crée un.`);
  for (const dir of dirs) {
    if (!existsSync(join(dir, DECLARATION))) throw new Error(`${relative(project.root, dir)} : pas de ${DECLARATION} (\`pp apps add-table\` en crée un)`);
  }
  const ctx = await session(project);
  for (const dir of dirs) await syncApp(project, ctx, dir, options);
  console.log(styleText('green', '\nSources de données écrites dans le .msapr.') + ' `pp pack` ou `pp push` pour les envoyer.');
}

// Ajoute des tables à datasources.yaml (créé au besoin avec les tables déjà dans l'app), puis synchronise l'app
async function addTables(project, [name, ...tables], options) {
  if (!name || !tables.length) throw new Error('Usage : pp apps add-table <App> <table…> (noms logiques)');
  const dir = appDir(project, name);
  const declared = declaredTables(dir) ?? tablesIn(readSources(msaprOf(dir))).map((t) => t.logicalName.toLowerCase());
  const added = tables.map((t) => t.toLowerCase()).filter((t) => !declared.includes(t));
  const ctx = await session(project);
  for (const table of added) if (!ctx.catalog.has(table)) throw new Error(`Table inconnue dans l'environnement : ${table}`);
  writeDeclaration(dir, [...declared, ...added]);
  console.log(styleText('gray', `${relative(project.root, join(dir, DECLARATION))} : ${added.length ? `${added.join(', ')} ajoutée(s)` : 'déjà à jour'}`));
  await syncApp(project, ctx, dir, options);
  console.log(styleText('green', '\nSources de données écrites dans le .msapr.') + ' `pp pack` ou `pp push` pour les envoyer.');
}

// Après pp tables apply : régénère les tables modifiées dans les apps qui les utilisent (sinon pa-formulas valide contre un schéma périmé)
export async function refreshApps(project, tables) {
  const wanted = new Set(tables.map((t) => t.toLowerCase()));
  const targets = appDirs(project).flatMap((dir) => {
    try {
      const msapr = msaprOf(dir);
      const used = tablesIn(readSources(msapr)).map((t) => t.logicalName.toLowerCase()).filter((t) => wanted.has(t));
      return used.length ? [{ dir, msapr, used }] : [];
    } catch {
      return [];
    }
  });
  if (!targets.length) return;
  const ctx = await session(project);
  for (const { dir, msapr, used } of targets) {
    let sources = readSources(msapr);
    for (const table of used) sources = addTable(sources, await generate(ctx, table));
    writeSources(msapr, sources);
    console.log(`${styleText('cyan', '~')} ${relative(project.root, dir)} : ${used.join(', ')} régénérée(s)`);
  }
}

export default async function apps(project, { args, yes }) {
  const [action = 'sync', ...rest] = args;
  if (action === 'sync') return sync(project, rest, { yes });
  if (action === 'add-table') return addTables(project, rest, { yes });
  throw new Error(`Action inconnue : ${action} (sync ou add-table)`);
}
