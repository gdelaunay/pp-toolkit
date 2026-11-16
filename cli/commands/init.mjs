// Prépare un projet : profil pac, environnement, solution (existante ou nouvelle), puis pp.config.json, pp.local.json, .gitignore, .zed/, tables/, views/, forms/, mda/, data/, connections.yaml, variables.yaml
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { styleText } from 'node:util';
import { checkTools, currentPacAccount } from '../../core/auth.mjs';
import { pac, pacOutput } from '../../core/pac.mjs';
import { connect } from '../../core/dataverse.mjs';
import { ask, choose, closePrompt, confirm } from '../../core/prompt.mjs';
import { CONFIG_FILE, LOCAL_FILE, loadProject, readConfig, writeLocal } from '../../core/project.mjs';
import pull from './pull.mjs';
import { EXAMPLE, localized, tr } from '../../core/i18n.mjs';

const toolRoot = resolve(import.meta.dirname, '../..');
const title = (text) => console.log(`\n${styleText('bold', text)}`);

// pac --json peut ajouter des lignes autour du JSON
const json = (out) => JSON.parse(out.slice(out.indexOf('['), out.lastIndexOf(']') + 1));

async function chooseProfile() {
  title(tr`1. Profil pac`);
  const profiles = (await pacOutput('auth', 'list')).split('\n').filter((l) => /^\[\d+\]/.test(l));
  if (profiles.length) {
    profiles.forEach((p) => console.log(`  ${p.trim()}`));
    const answer = await ask(tr`Numéro du profil, Entrée pour garder l'actif (*), n pour en créer un`, '*');
    if (answer === '*') return;
    if (answer !== 'n') return pac('auth', 'select', '--index', answer);
  }
  console.log(tr`Connexion dans le navigateur…`);
  await pac('auth', 'create');
}

async function chooseEnvironment() {
  title(tr`2. Environnement de dev`);
  const envs = json(await pacOutput('env', 'list', '--json'));
  const env = await choose(tr`Numéro`, envs, (e) => `${e.FriendlyName}  ${styleText('gray', e.EnvironmentUrl)}`);
  return env.EnvironmentUrl.replace(/\/?$/, '/');
}

async function chooseSolution(root, envUrl) {
  title(tr`3. Solution`);
  const solutions = json(await pacOutput('solution', 'list', '--environment', envUrl, '--json')).filter((s) => !s.IsManaged);
  const NEW = { FriendlyName: tr`Nouvelle solution (locale)` };
  const solution = await choose(tr`Numéro`, [NEW, ...solutions],
    (s) => (s === NEW ? s.FriendlyName : `${s.FriendlyName}  ${styleText('gray', s.SolutionUniqueName)}`));
  if (solution !== NEW) return { name: solution.SolutionUniqueName, isNew: false };

  const name = await ask(tr`Nom unique de la solution`);
  const { publisher, prefix, optionPrefix } = await choosePublisher(envUrl);
  const dir = join(root, 'solutions', name);
  await pac('solution', 'init', '--publisher-name', publisher, '--publisher-prefix', prefix, '--outputDirectory', dir);
  // pac tire au hasard le préfixe des valeurs de choix : on reprend celui de l'éditeur de l'environnement
  const solutionXml = join(dir, 'src', 'Other', 'Solution.xml');
  writeFileSync(solutionXml, readFileSync(solutionXml, 'utf8')
    .replace(/(<CustomizationOptionValuePrefix>)\d+/, `$1${optionPrefix}`));
  return { name, isNew: true };
}

// Éditeur de la nouvelle solution : un de l'environnement, ou créé dans l'environnement (Web API, jeton az)
async function choosePublisher(envUrl) {
  title(tr`Éditeur`);
  const dv = await connect({ envUrl, tenant: currentPacAccount()?.tenant });
  const publishers = (await dv.get('publishers?$select=uniquename,friendlyname,customizationprefix,customizationoptionvalueprefix&$filter=isreadonly eq false&$orderby=friendlyname')).value
    .filter((p) => p.customizationprefix); // Sans préfixe : éditeurs Microsoft
  const NEW = { friendlyname: tr`Nouvel éditeur` };
  const chosen = await choose(tr`Numéro`, [NEW, ...publishers],
    (p) => (p === NEW ? p.friendlyname : `${p.friendlyname}  ${styleText('gray', tr`${p.uniquename}, préfixe ${p.customizationprefix}`)}`));
  if (chosen !== NEW) return { publisher: chosen.uniquename, prefix: chosen.customizationprefix, optionPrefix: chosen.customizationoptionvalueprefix };

  const friendlyname = await ask(tr`Nom de l'éditeur`);
  const uniquename = await ask(tr`Nom unique`, friendlyname.normalize('NFD').replace(/[^A-Za-z0-9]/g, ''));
  let prefix;
  while (!/^[a-z][a-z0-9]{1,7}$/.test(prefix = (await ask(tr`Préfixe (2 à 8 caractères, minuscules et chiffres)`)).toLowerCase()) || prefix.startsWith('mscrm')) {
    console.log(tr`Préfixe invalide.`);
  }
  // Préfixe des valeurs de choix : 10000 à 99999, comme le maker
  const customizationoptionvalueprefix = 10000 + Math.floor(Math.random() * 90000);
  await dv.post('publishers', { uniquename, friendlyname, customizationprefix: prefix, customizationoptionvalueprefix });
  console.log(tr`Éditeur ${uniquename} créé dans l'environnement.`);
  return { publisher: uniquename, prefix, optionPrefix: customizationoptionvalueprefix };
}

// .gitignore du projet : celui du modèle, ou l'existant complété des entrées du modèle qui lui manquent
export function writeGitignore(root) {
  const template = readFileSync(localized(join(toolRoot, 'templates', 'project', 'gitignore')), 'utf8');
  const file = join(root, '.gitignore');
  if (!existsSync(file)) return writeFileSync(file, template);
  const entries = (text) => text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  const current = readFileSync(file, 'utf8');
  const missing = entries(template).filter((l) => !entries(current).includes(l));
  if (missing.length) writeFileSync(file, `${current.replace(/\r?\n?$/, '\n')}\n# pp-toolkit\n${missing.join('\n')}\n`);
}

// Zed du projet : tasks telles quelles (elles appellent pp du PATH), schémas YAML en chemins absolus vers l'installation npm du toolkit.
// Variantes .en (tasks.en.json) : copiées sous le nom de base quand les messages sont en anglais.
// Un fichier déjà là et différent n'est réécrit qu'après confirmation.
export async function writeZed(root) {
  const zed = join(root, '.zed');
  mkdirSync(zed, { recursive: true });
  const schemas = pathToFileURL(join(toolRoot, 'reference', 'schemas')).href + '/';
  const files = readdirSync(join(toolRoot, '.zed')).filter((file) => !file.includes('.en.')).map((file) => ({
    name: `.zed/${file}`,
    dest: join(zed, file),
    content: readFileSync(localized(join(toolRoot, '.zed', file)), 'utf8').replaceAll('./reference/schemas/', schemas),
  }));
  const modified = files.filter((f) => existsSync(f.dest) && readFileSync(f.dest, 'utf8') !== f.content);
  const overwrite = modified.length > 0 && await confirm(tr`${modified.map((f) => f.name).join(' et ')} : déjà là, différent de celui du toolkit. Le réécrire ?`, 'n');
  for (const f of files) if (overwrite || !modified.includes(f)) writeFileSync(f.dest, f.content);
}

export default async function init(_project, { args }) {
  const root = resolve(args[0] ?? '.');
  const configFile = join(root, CONFIG_FILE);
  try {
    if (existsSync(configFile)) {
      const config = readConfig(configFile);
      console.log(tr`Un projet est déjà configuré dans ${root} :`);
      console.log(tr`  Solution : ${config.solution}`);
      for (const [name, url] of Object.entries(config.environments ?? {})) console.log(tr`  Env '${name}' : ${url}`);
      if (!(await confirm(tr`L'écraser ?`, 'n'))) return;
    }
    mkdirSync(root, { recursive: true });

    checkTools();
    await chooseProfile();
    const envUrl = await chooseEnvironment();
    const solution = await chooseSolution(root, envUrl);

    title(tr`4. Fichiers du projet`);
    const config = { solution: solution.name, environments: { dev: envUrl }, checkerGeo: 'France' };
    writeFileSync(configFile, JSON.stringify(config, null, 2) + '\n');
    // Compte pac du projet sur ce poste : resélectionné par chaque commande si un autre profil est actif
    writeLocal(root, { pac: currentPacAccount() });
    writeGitignore(root);
    await writeZed(root);
    // Exemples en _ : ignorés par pp tables, pp views, pp forms, pp mda et pp data, à renommer pour les appliquer
    const tables = join(root, 'tables');
    const withTables = !existsSync(tables);
    if (withTables) {
      mkdirSync(tables);
      copyFileSync(localized(join(toolRoot, 'templates', 'tables', 'exemple.yaml')), join(tables, EXAMPLE));
    }
    // Vues, formulaires et apps model-driven : même principe, un dossier chacun
    const withUi = {};
    for (const kind of ['views', 'forms', 'mda']) {
      const dir = join(root, kind);
      withUi[kind] = !existsSync(dir);
      if (!withUi[kind]) continue;
      mkdirSync(dir);
      copyFileSync(localized(join(toolRoot, 'templates', kind, 'exemple.yaml')), join(dir, EXAMPLE));
    }
    const data = join(root, 'data');
    const withData = !existsSync(data);
    if (withData) {
      mkdirSync(data);
      copyFileSync(localized(join(toolRoot, 'templates', 'data', 'exemple.yaml')), join(data, EXAMPLE));
    }
    // Liste vide, entrées en commentaire : rien n'est créé tant qu'elles ne sont pas décommentées
    const connections = join(root, 'connections.yaml');
    const withConnections = !existsSync(connections);
    if (withConnections) copyFileSync(localized(join(toolRoot, 'templates', 'connections', 'exemple.yaml')), connections);
    const variables = join(root, 'variables.yaml');
    const withVariables = !existsSync(variables);
    if (withVariables) copyFileSync(localized(join(toolRoot, 'templates', 'variables', 'exemple.yaml')), variables);
    const examples = [withTables && `tables/${EXAMPLE}`, withUi.views && `views/${EXAMPLE}`, withUi.forms && `forms/${EXAMPLE}`, withUi.mda && `mda/${EXAMPLE}`, withData && `data/${EXAMPLE}`, withConnections && 'connections.yaml', withVariables && 'variables.yaml'].filter(Boolean);
    console.log(tr`${CONFIG_FILE}, ${LOCAL_FILE}, .gitignore, .zed/${examples.length ? tr` et ${examples.join(', ')}` : ''} écrits dans ${root}`);

    if (!solution.isNew && (await confirm(tr`Lancer le pull maintenant ?`, 'o'))) {
      await pull(loadProject({ root }));
    }
  } finally {
    closePrompt();
  }
}
