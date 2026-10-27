// Prépare un projet : profil pac, environnement, solution (existante ou nouvelle), puis pp.config.json, .gitignore, .zed/
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { styleText } from 'node:util';
import { pac, pacOutput } from '../../core/pac.mjs';
import { CONFIG_FILE, loadProject } from '../../core/project.mjs';
import pull from './pull.mjs';

const toolRoot = resolve(import.meta.dirname, '../..');
const rl = createInterface({ input: process.stdin });
// Lignes mises en file : marche aussi quand les réponses arrivent toutes d'un coup (stdin redirigé)
const lines = rl[Symbol.asyncIterator]();
const title = (text) => console.log(`\n${styleText('bold', text)}`);

// pac --json peut ajouter des lignes autour du JSON
const json = (out) => JSON.parse(out.slice(out.indexOf('['), out.lastIndexOf(']') + 1));

async function ask(question, fallback) {
  process.stdout.write(`${question}${fallback ? ` [${fallback}]` : ''} : `);
  const { value, done } = await lines.next();
  if (done) throw new Error('Saisie interrompue.');
  const answer = value.trim();
  return answer || fallback || ask(question, fallback);
}

async function choose(question, items, label) {
  items.forEach((item, i) => console.log(`  ${i + 1}. ${label(item)}`));
  const n = Number(await ask(question));
  return items[n - 1] ?? choose(question, items, label);
}

async function chooseProfile() {
  title('1. Profil pac');
  const profiles = (await pacOutput('auth', 'list')).split('\n').filter((l) => /^\[\d+\]/.test(l));
  if (profiles.length) {
    profiles.forEach((p) => console.log(`  ${p.trim()}`));
    const answer = await ask('Numéro du profil, Entrée pour garder l\'actif (*), n pour en créer un', '*');
    if (answer === '*') return;
    if (answer !== 'n') return pac('auth', 'select', '--index', answer);
  }
  console.log('Connexion dans le navigateur…');
  await pac('auth', 'create');
}

async function chooseEnvironment() {
  title('2. Environnement de dev');
  const envs = json(await pacOutput('env', 'list', '--json'));
  const env = await choose('Numéro', envs, (e) => `${e.FriendlyName}  ${styleText('gray', e.EnvironmentUrl)}`);
  return env.EnvironmentUrl.replace(/\/?$/, '/');
}

async function chooseSolution(root, envUrl) {
  title('3. Solution');
  const solutions = json(await pacOutput('solution', 'list', '--environment', envUrl, '--json')).filter((s) => !s.IsManaged);
  const NEW = { FriendlyName: 'Nouvelle solution (locale)' };
  const solution = await choose('Numéro', [NEW, ...solutions],
    (s) => (s === NEW ? s.FriendlyName : `${s.FriendlyName}  ${styleText('gray', s.SolutionUniqueName)}`));
  if (solution !== NEW) return { name: solution.SolutionUniqueName, isNew: false };

  const name = await ask('Nom unique de la solution');
  const publisher = await ask('Nom de l\'éditeur');
  const prefix = await ask('Préfixe de l\'éditeur');
  await pac('solution', 'init', '--publisher-name', publisher, '--publisher-prefix', prefix, '--outputDirectory', join(root, 'solutions', name));
  return { name, isNew: true };
}

// Tasks Zed et schéma pa.yaml de cet outil : chemins relatifs si l'outil est le sous-module .pp/ du projet, absolus sinon
function writeZed(root) {
  const zed = join(root, '.zed');
  mkdirSync(zed, { recursive: true });
  const pp = join(root, '.pp');
  const isSubmodule = existsSync(pp) && relative(realpathSync.native(pp), realpathSync.native(toolRoot)) === '';
  const cli = isSubmodule ? '$ZED_WORKTREE_ROOT/.pp/cli/pp.mjs' : join(toolRoot, 'cli', 'pp.mjs').replace(/\\/g, '/');
  const schema = isSubmodule
    ? './.pp/reference/schemas/pa.schema.yaml'
    : pathToFileURL(join(toolRoot, 'reference', 'schemas', 'pa.schema.yaml')).href;
  for (const file of readdirSync(join(toolRoot, '.zed'))) {
    const content = readFileSync(join(toolRoot, '.zed', file), 'utf8')
      .replaceAll('$ZED_WORKTREE_ROOT/cli/pp.mjs', cli)
      .replaceAll('./reference/schemas/pa.schema.yaml', schema);
    writeFileSync(join(zed, file), content);
  }
}

// pac est indispensable ; az ne sert qu'à la création de tables
function checkPrerequisites() {
  const has = (cmd) => spawnSync(`${cmd} --version`, { shell: true, stdio: 'ignore' }).status === 0;
  if (!has('pac')) throw new Error('pac introuvable : installer Power Platform CLI (https://aka.ms/PowerAppsCLI)');
  if (!has('az')) console.log(styleText('yellow', 'az introuvable : requis pour la création de tables (https://aka.ms/installazurecli)'));
}

export default async function init(_project, { args }) {
  const root = resolve(args[0] ?? '.');
  const configFile = join(root, CONFIG_FILE);
  try {
    if (existsSync(configFile)) {
      const config = JSON.parse(readFileSync(configFile, 'utf8'));
      console.log(`Un projet est déjà configuré dans ${root} :`);
      console.log(`  Solution : ${config.solution}`);
      for (const [name, url] of Object.entries(config.environments ?? {})) console.log(`  Env '${name}' : ${url}`);
      if ((await ask('L\'écraser ? (o/n)', 'n')).toLowerCase() !== 'o') return;
    }
    mkdirSync(root, { recursive: true });

    checkPrerequisites();
    await chooseProfile();
    const envUrl = await chooseEnvironment();
    const solution = await chooseSolution(root, envUrl);

    title('4. Fichiers du projet');
    const config = { solution: solution.name, environments: { dev: envUrl }, checkerGeo: 'France' };
    writeFileSync(configFile, JSON.stringify(config, null, 2) + '\n');
    copyFileSync(join(toolRoot, 'templates', 'project', 'gitignore'), join(root, '.gitignore'));
    writeZed(root);
    console.log(`${CONFIG_FILE}, .gitignore et .zed/ écrits dans ${root}`);

    if (!solution.isNew && (await ask('Lancer le pull maintenant ? (o/n)', 'o')).toLowerCase() === 'o') {
      await pull(loadProject({ root }));
    }
  } finally {
    rl.close();
  }
}
