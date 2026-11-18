// Projet = dossier qui contient pp.config.json (repo de solution ; pour le toolkit lui-même : sandbox/).
// L'outil est installé à part (npm global) : rien ici ne dépend de son emplacement.
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { stripBom } from './fs.mjs';
import { tr } from './i18n.mjs';

export const CONFIG_FILE = 'pp.config.json';
// Réglages propres au poste (compte pac), ignorés par Git
export const LOCAL_FILE = 'pp.local.json';

// pp.config.json, BOM toléré (fichier enregistré par PowerShell 5 ou le Bloc-notes)
export const readConfig = (file) => JSON.parse(stripBom(readFileSync(file, 'utf8')));

const readLocal = (root) => (existsSync(join(root, LOCAL_FILE)) ? readConfig(join(root, LOCAL_FILE)) : {});
export const writeLocal = (root, local) => writeFileSync(join(root, LOCAL_FILE), JSON.stringify({ ...readLocal(root), ...local }, null, 2) + '\n');

// L'URL part en argument de pac et az : hôte limité aux caractères d'un nom de domaine ou d'une adresse IP
function checkedUrl(url, env) {
  const parsed = URL.canParse(url) ? new URL(url) : undefined;
  if (!parsed || !/^https?:$/.test(parsed.protocol) || !/^(\[[0-9a-f:.]+\]|[a-z0-9.-]+)$/.test(parsed.hostname)) {
    throw new Error(tr`Environnement '${env}' : URL invalide dans ${CONFIG_FILE} (${url})`);
  }
  return url;
}

// Racine explicite (--root), sinon on remonte depuis le dossier courant jusqu'au pp.config.json
export function findProjectRoot(explicit) {
  if (explicit) {
    const root = realpathSync.native(resolve(explicit));
    if (!existsSync(join(root, CONFIG_FILE))) throw new Error(tr`${CONFIG_FILE} absent de ${root}`);
    return root;
  }
  for (let dir = realpathSync.native(process.cwd()); ; dir = dirname(dir)) {
    if (existsSync(join(dir, CONFIG_FILE))) return dir;
    if (dirname(dir) === dir) {
      throw new Error(tr`${CONFIG_FILE} introuvable depuis ${process.cwd()} : lance pp depuis un projet, ou passe --root.`);
    }
  }
}

export function loadProject({ root: explicitRoot, env = 'dev', solution } = {}) {
  const root = findProjectRoot(explicitRoot);
  const config = readConfig(join(root, CONFIG_FILE));
  const solutionName = solution ?? config.solution;
  if (!solutionName) throw new Error(tr`Champ "solution" absent de ${CONFIG_FILE}`);

  return {
    root,
    config,
    solution: solutionName,
    env,
    // Compte pac du projet sur ce poste ; pp.config.json le porte encore dans les projets créés avant pp.local.json
    pac: readLocal(root).pac ?? config.pac,
    // Résolu à la demande : status, validate et pack n'ont pas besoin d'environnement
    get envUrl() {
      const url = config.environments?.[env];
      if (!url) throw new Error(tr`Environnement '${env}' absent de ${CONFIG_FILE}`);
      return checkedUrl(url, env);
    },
    paths: {
      solutions: join(root, 'solutions'),
      solution: join(root, 'solutions', solutionName),
      apps: join(root, 'apps'),
      libraries: join(root, 'libraries'),
      tables: join(root, 'tables'),
      views: join(root, 'views'),
      forms: join(root, 'forms'),
      mda: join(root, 'mda'),
      data: join(root, 'data'),
      connections: join(root, 'connections.yaml'),
      connectors: join(root, 'connectors'),
      variables: join(root, 'variables.yaml'),
      out: join(root, 'out'),
    },
  };
}
