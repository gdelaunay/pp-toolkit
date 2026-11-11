// Projet = dossier qui contient pp.config.json (repo de solution, ou ce repo en mode POC).
// L'outil peut vivre ailleurs (sous-module .pp/, install globale) : rien ici ne dépend de son emplacement.
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { stripBom } from './fs.mjs';

export const CONFIG_FILE = 'pp.config.json';

// pp.config.json, BOM toléré (fichier enregistré par PowerShell 5 ou le Bloc-notes)
export const readConfig = (file) => JSON.parse(stripBom(readFileSync(file, 'utf8')));

// Racine explicite (--root), sinon on remonte depuis le dossier courant jusqu'au pp.config.json
export function findProjectRoot(explicit) {
  if (explicit) {
    const root = realpathSync.native(resolve(explicit));
    if (!existsSync(join(root, CONFIG_FILE))) throw new Error(`${CONFIG_FILE} absent de ${root}`);
    return root;
  }
  for (let dir = realpathSync.native(process.cwd()); ; dir = dirname(dir)) {
    if (existsSync(join(dir, CONFIG_FILE))) return dir;
    if (dirname(dir) === dir) {
      throw new Error(`${CONFIG_FILE} introuvable depuis ${process.cwd()} : lance pp depuis un projet, ou passe --root.`);
    }
  }
}

export function loadProject({ root: explicitRoot, env = 'dev', solution } = {}) {
  const root = findProjectRoot(explicitRoot);
  const config = readConfig(join(root, CONFIG_FILE));
  const solutionName = solution ?? config.solution;
  if (!solutionName) throw new Error(`Champ "solution" absent de ${CONFIG_FILE}`);

  return {
    root,
    config,
    solution: solutionName,
    env,
    // Résolu à la demande : status, validate et pack n'ont pas besoin d'environnement
    get envUrl() {
      const url = config.environments?.[env];
      if (!url) throw new Error(`Environnement '${env}' absent de ${CONFIG_FILE}`);
      return url;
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
      variables: join(root, 'variables.yaml'),
      out: join(root, 'out'),
    },
  };
}
