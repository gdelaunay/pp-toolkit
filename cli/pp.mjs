#!/usr/bin/env node
// Point d'entrée unique (tasks Zed, terminal, CI) : pp <commande> [options]
import { parseArgs, styleText } from 'node:util';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { currentPacAccount, ensurePac } from '../core/auth.mjs';
import { LOCAL_FILE, loadProject, writeLocal } from '../core/project.mjs';
import { closePrompt } from '../core/prompt.mjs';
import { tr } from '../core/i18n.mjs';

const commandsDir = join(import.meta.dirname, 'commands');
const commands = readdirSync(commandsDir).map((f) => f.replace(/\.mjs$/, ''));
const { version } = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'package.json'), 'utf8'));

const usage = tr`Usage : pp <commande> [options]  (pp-toolkit ${version})

Commandes : ${commands.join(', ')}

Options :
  --env <nom>        environnement de pp.config.json (défaut : dev)
  --solution <nom>   remplace la solution de pp.config.json
  --file <chemin>    limite pack/validate au composant qui contient ce fichier
  --root <dossier>   racine du projet (défaut : recherche de pp.config.json en remontant)
  --yes              pas de confirmation (pp pull, pp push, pp tables push, pp tables pull, pp views push/pull, pp forms push/pull, pp mda push, pp apps sync, pp data push, pp connections push/pull, pp variables push/pull) ; hors de dev, refusé pour pp push et les suppressions
  --destructive      pp tables, pp views, pp forms, pp mda, pp data, pp connections, pp variables : supprime aussi ce qui manque dans les fichiers (données perdues)
  --detailed         pp tables erd : colonnes des tables dans le diagramme
  --open             pp tables erd : ouvre le diagramme dans le navigateur
  --activate         pp push : active ensuite les flows désactivés (pp flows activate)
  --refresh          pp apps sync : régénère aussi les tables déjà dans l'app (schéma relu dans l'environnement)
  --out <fichier>    pp apps export : chemin du package (défaut : out/<App>.zip)

pp init [dossier]    prépare un projet (défaut : dossier courant)
pp tables [plan|push] [--destructive]   applique tables/*.yaml à l'environnement (défaut : plan)
pp tables pull [table…]  récupère l'environnement dans tables/*.yaml (tables nommées : nouveau fichier)
pp tables erd [--detailed] [--open]   écrit le diagramme entité-relation (Mermaid) de tables/*.yaml dans tables/erd.md et erd.html (--detailed : erd-detailed.*)
pp views [plan|push] [--destructive]   applique views/*.yaml (vues publiques) à l'environnement, sans écraser le reste (défaut : plan)
pp forms [plan|push] [--destructive]   applique forms/*.yaml (formulaires principaux) à l'environnement, sans écraser le reste (défaut : plan)
pp views pull [table [nom…]]   récupère l'environnement dans views/*.yaml (vues du YAML ; table seule : liste ; noms : ajoutées)
pp forms pull [table [nom…]]   même chose pour forms/*.yaml
pp mda [plan|push] [--destructive]   applique mda/*.yaml (apps model-driven : sitemap généré, tables, vues et formulaires) à l'environnement (défaut : plan)
pp apps sync [App…]      écrit dans le .msapr les tables de datasources.yaml, les réglages de settings.yaml, les tests de tests/ et les composants des bibliothèques de libraries/ (défaut : toutes les apps concernées)
pp apps add-table <App> <table…>   ajoute des tables à datasources.yaml, puis synchronise l'app
pp apps tests pull <App>   extrait les tests Test Studio de l'app dans apps/<App>/tests/*.yaml
pp apps tests sync [App…]   écrit tests/*.yaml dans le .msapr
pp apps new <Nom> [--format tablette|telephone] [--template <nom>]   crée une app dans la solution d'après templates/apps/<nom>/ (défaut : tablette, canvas)
pp apps export <App> [--out <fichier.zip>]   package hors solution de l'app (manifest.json + .msapp), à importer par « Importer une app canvas »
pp libraries new <Nom>   crée une bibliothèque de composants vide dans la solution (libraries/)
pp data [plan|push] [fichier…] [--destructive]   pousse data/*.yaml et data/*.csv dans l'environnement --env (défaut : plan)
pp data pull <table> [--filter <odata>] [--top N] [--columns a,b] [--csv]   écrit data/<table>.yaml (ou .csv)
pp connections [plan|push] [--destructive]   applique connections.yaml (références de connexion) à la solution (défaut : plan)
pp connections pull   récupère les références de la solution dans connections.yaml
pp connections link [ref…]   lie les références à une connexion existante ou nouvelle (pa, autre compte possible)
pp variables [plan|push|pull] [--destructive]   applique variables.yaml (variables d'environnement, valeurs de --env hors solution) (défaut : plan)
pp flows [plan]   flows de la solution : état dans l'environnement, références pas prêtes
pp flows new <Nom> [--template manual|schedule|dataverse]   crée un flow dans la solution d'après templates/flows/
pp flows activate [Nom…]   active les flows (défaut : tous les désactivés) après vérification des références
pp flows connectors refresh   liste des connecteurs de l'environnement → reference/flows/connectors.json
pp flows connectors get <shared_x…>   opérations d'un connecteur (swagger réduit) → reference/flows/connectors/<nom>.json
pp data query <table> [--filter <odata>] [--top N] [--columns a,b]   affiche des enregistrements`;

let values, positionals;
try {
  ({ values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      env: { type: 'string', default: 'dev' },
      solution: { type: 'string' },
      file: { type: 'string' },
      root: { type: 'string' },
      yes: { type: 'boolean' },
      refresh: { type: 'boolean' },
      destructive: { type: 'boolean' },
      format: { type: 'string' },
      template: { type: 'string' },
      out: { type: 'string' },
      filter: { type: 'string' },
      top: { type: 'string' },
      columns: { type: 'string' },
      csv: { type: 'boolean' },
      detailed: { type: 'boolean' },
      open: { type: 'boolean' },
      activate: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' },
    },
  }));
} catch (e) {
  // Option inconnue : message court au lieu de la pile de parseArgs
  const unknown = e.message.match(/Unknown option '([^']+)'/);
  console.error(styleText('red', unknown ? tr`Option inconnue : ${unknown[1]} (\`pp --help\` pour les options).` : e.message));
  process.exit(1);
}

const [name, ...rest] = positionals;
if (values.version) {
  console.log(version);
  process.exit(0);
}
if (values.help || !name) {
  console.log(usage);
  process.exit(name || values.help ? 0 : 1);
}
const commandFile = join(commandsDir, `${name}.mjs`);
if (!existsSync(commandFile)) {
  console.error(tr`Commande inconnue : ${name}\n\n${usage}`);
  process.exit(1);
}

try {
  // online (export de la commande, booléen ou fonction des arguments) : elle appelle l'environnement,
  // le profil pac est vérifié (ou créé) avant de commencer
  const { default: run, online } = await import(pathToFileURL(commandFile));
  // init crée le projet : il n'y en a pas encore à charger
  const project = name === 'init' ? undefined : loadProject(values);
  const needsPac = typeof online === 'function' ? online(rest, project) : online;
  if (needsPac) project.tenant = await ensurePac(project.pac);
  await run(project, { ...values, args: rest });
  // Projet sans compte pac sur ce poste (cloné) : le profil qui vient de servir devient le sien
  if (needsPac && !project.pac && !process.exitCode && currentPacAccount()) {
    writeLocal(project.root, { pac: currentPacAccount() });
    console.log(styleText('gray', tr`Profil pac ${currentPacAccount().user} retenu pour ce projet (${LOCAL_FILE}).`));
  }
} catch (e) {
  // Dépendance npm du toolkit absente (import d'un paquet, pas d'un fichier local) : on dit quoi faire
  const missing = e.code === 'ERR_MODULE_NOT_FOUND' && e.message.match(/Cannot find package '([^']+)'/);
  console.error(styleText('red', missing
    ? tr`Dépendance ${missing[1]} absente : réinstalle le toolkit (\`npm i -g @gdelaunay/pp-toolkit\`).`
    : e.message));
  process.exitCode = 1;
} finally {
  closePrompt();
}
