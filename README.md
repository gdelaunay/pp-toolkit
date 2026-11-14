# pp-toolkit

CLI `pp` pour développer des solutions Power Platform en local : orchestration de `pac`, validation statique des sources et référentiel technique (schémas, doc `pac`).

Projet indépendant, non affilié à Microsoft ni approuvé par Microsoft. Les formats et comportements de Power Apps qu'il prend en charge ont été relevés par observation (fichiers exportés, résultats dans Studio), pour l'interopérabilité. Microsoft, Power Platform, Power Apps, Power Automate et Dataverse sont des marques du groupe Microsoft.

Le toolkit s'installe globalement via npm (une fois par machine). Un projet correspond à une solution Power Platform. Il démarre d'un repo vide : `pp init` y crée `pp.config.json`, puis `pp pull` exporte la solution de l'environnement et en extrait les sources dans `solutions/`.

```
mon-projet/            repo Git du projet
  pp.config.json       solution et environnements, écrit par pp init
  solutions/<nom>/     sources de la solution, extraites par pp pull
  apps/<nom>/          canvas apps décompressées (+ datasources.yaml, settings.yaml, tests/)
  tables/*.yaml        specs des tables (pp tables)
  views/*.yaml         vues (pp views)
  forms/*.yaml         formulaires (pp forms)
  mda/*.yaml           apps model-driven (pp mda)
  data/*.yaml|csv      enregistrements (pp data)
  connections.yaml     références de connexion (pp connections)
  variables.yaml       variables d'environnement (pp variables)
```

## Prérequis

- [Node.js 22+](https://nodejs.org/fr/download)
- [Power Platform CLI](https://learn.microsoft.com/power-platform/developer/cli/introduction) (`pac`)
- [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli) (`az`) : `pp tables`, `pp data` et tables des canvas apps
- [SDK .NET 10](https://dotnet.microsoft.com/download) : validation des formules Power Fx

`pp init` vérifie leur présence.

## Installation

Une fois par machine (Node 22+) :

```
npm config set @gdelaunay:registry https://forgejo.gdelaunay.fr/api/packages/gdelaunay/npm/
npm install -g @gdelaunay/pp-toolkit
```

Le scope `@gdelaunay` vient du registry Forgejo, le reste de npmjs. Mise à jour : `npm update -g @gdelaunay/pp-toolkit`. `pp --version` affiche la version installée.

Puis dans le repo du projet (nouveau dossier, `git init` fait) : `pp init`.

## Publication (mainteneurs)

Setup unique : token Forgejo (Settings → Applications, permission package Read and Write, all repositories), puis :

```
npm config set //forgejo.gdelaunay.fr/api/packages/gdelaunay/npm/:_authToken=<TOKEN>
```

Release (`npm version` bumpe package.json, committe et tague) :

```
npm version patch|minor|major
git push --follow-tags
npm publish
```

`npm whoami` ne fonctionne pas sur Forgejo (endpoint non implémenté) : le premier `npm publish` sert de test du token.

`init` demande le profil pac, l'environnement et la solution (existante, ou nouvelle avec un éditeur de l'environnement ou créé à la volée, ce qui demande `az`), puis génère `pp.config.json` :

```json
{
  "solution": "MaSolution",
  "environments": { "dev": "https://<org>.crm<N>.dynamics.com/" },
  "pac": { "user": "moi@client.com", "tenant": "<tenant id>" },
  "checkerGeo": "France"
}
```

Environnement à une adresse locale (`http://localhost:5555`, DataWorld) : `pp data` l'appelle sans jeton az.

`pac` : compte du profil pac choisi à l'init. Le profil pac actif est global à la machine : chaque commande resélectionne celui du projet s'il en est actif un autre.

## Commandes

`pp <commande> [--env dev] [--solution X] [--file f] [--root dir] [--yes]`

| Commande | Effet |
|---|---|
| `init [dossier]` | Interactif : profil pac, environnement, solution existante ou nouvelle (`pac solution init`), puis écrit `pp.config.json`, `.gitignore`, `.zed/`, `tables/_exemple.yaml`, `views/_exemple.yaml`, `forms/_exemple.yaml`, `mda/_exemple.yaml`, `data/_exemple.yaml`, `connections.yaml` et `variables.yaml` (s'ils n'existent pas) et propose un `pull` |
| `status` | Profil pac, compte az, solution et environnement ciblés |
| `pull` | `clone` puis `sync` de la solution ; décompresse les canvas dans `apps/<nom>/` et les bibliothèques de composants dans `libraries/<nom>/` |
| `validate [chemins…]` | Lance les validateurs (tout le projet, chemins donnés ou composant de `--file`) |
| `pack` | `validate`, repack des canvas, puis `out/<solution>.zip`. `--file` limite au composant concerné |
| `push` | `pack`, puis import et publish sur `--env` |
| `check` | `pack`, puis Solution Checker (`out/checker`) |
| `tables [push\|pull]` | Compare `tables/*.yaml` à l'environnement, puis (`push`) crée ou met à jour tables, colonnes, choix, lookups et clés dans la solution, ou (`pull`) récupère l'environnement dans le YAML ([docs/tables.md](docs/tables.md)). `--yes` sans confirmation, `--destructive` supprime aussi ce qui manque dans le YAML |
| `views [push\|pull]`, `forms [push\|pull]` | Compare `views/*.yaml` ou `forms/*.yaml` aux vues publiques ou aux formulaires principaux des tables, puis (`push`) ajoute ce qui manque dans la solution, sans écraser le reste (réglages et contrôles PCF ajoutés dans le maker) ; `pull` récupère l'environnement dans le YAML ([docs/views-forms.md](docs/views-forms.md)). `--yes` sans confirmation, `--destructive` retire aussi ce qui manque dans le YAML |
| `mda [push]` | Compare `mda/*.yaml` aux apps model-driven, puis (`push`) crée ou met à jour l'app, son sitemap (généré) et ses tables, vues et formulaires, dans la solution ([docs/model-apps.md](docs/model-apps.md)). `--yes` sans confirmation, `--destructive` retire de l'app les composants absents du YAML |
| `apps [sync\|add-table\|tests\|new]` | Canvas apps : `sync` écrit dans le `.msapr` les tables de `datasources.yaml`, les réglages de `settings.yaml`, les tests de `tests/` et les composants mis à jour des bibliothèques, `add-table <App> <table…>` ajoute des tables, `tests pull <App>` / `tests sync [App…]` extraient ou écrivent les tests Test Studio, `tests run [App…]` les joue en local sans publier ([docs/tests.md](docs/tests.md)), `new <Nom>` crée une app vide dans la solution ([docs/canvas.md](docs/canvas.md)). `--yes` sans confirmation |
| `libraries new <Nom>` | Crée une bibliothèque de composants vide dans la solution ([docs/canvas.md](docs/canvas.md#bibliothèques-de-composants)) |
| `data [push\|pull\|query]` | Compare `data/*.yaml` et `data/*.csv` à l'environnement `--env`, puis (`push`) crée ou met à jour les enregistrements, ou (`pull <table>`) écrit les enregistrements de l'environnement dans un fichier, ou (`query <table>`) les affiche ([docs/data.md](docs/data.md)). `--yes` sans confirmation, `--destructive` supprime aussi les enregistrements absents des fichiers |
| `connections [push\|pull\|link]` | Compare `connections.yaml` aux références de connexion de la solution et affiche leurs liaisons, puis (`push`) les crée ou met à jour, (`pull`) récupère la solution dans le YAML, ou (`link [ref…]`) lie chaque référence à une connexion existante ou créée avec `pa`, sous un autre compte si besoin ([docs/connections.md](docs/connections.md)). `--yes` sans confirmation, `--destructive` supprime les références absentes du YAML |
| `variables [push|pull]` | Compare `variables.yaml` aux variables d'environnement de la solution et à leurs valeurs dans `--env`, puis (`push`) crée ou met à jour les définitions (dans la solution) et les valeurs (hors solution), ou (`pull`) récupère la solution et les valeurs dans le YAML ([docs/variables.md](docs/variables.md)). `--yes` sans confirmation, `--destructive` supprime les variables et valeurs absentes du YAML |
| `flows [new\|activate\|connectors]` | Flows Power Automate de la solution (`solutions/<solution>/src/Workflows/`) : sans action, état de chaque flow dans l'environnement et références pas prêtes ; `new <Nom> [--template manual\|schedule\|dataverse]` crée un flow, `activate [Nom…]` active les flows désactivés après vérification des références, `connectors refresh` / `connectors get <shared_x…>` récupèrent les fiches de connecteurs. `pp push --activate` importe puis active ([docs/flows.md](docs/flows.md)) |
| `maker` | Ouvre le maker portal sur l'environnement |

Toute erreur de validation bloque `pack`, `push`, `check`, `tables`, `views`, `forms`, `mda`, `data`, `connections` et `variables`.

Les commandes en ligne vérifient le profil pac et proposent `pac auth create` s'il manque ; `tables`, `views`, `forms`, `mda`, `apps`, `data`, `connections`, `variables` et `flows` font de même pour `az login` (dans le tenant du profil pac), `connections link` pour `pa auth login` (CLI Power Apps, installée comme dépendance du toolkit).

## Documentation des modules

| Module | Doc |
|---|---|
| Canvas apps : cycle de travail, validateurs, tables Dataverse des apps, bibliothèques de composants | [docs/canvas.md](docs/canvas.md) |
| Tests Test Studio : `apps/<App>/tests/*.yaml`, `pp apps tests` (dont exécution locale) | [docs/tests.md](docs/tests.md) |
| Formules Power Fx : validateur `pa-formulas`, moteur `engine/fx/`, exécution locale des tests | [docs/powerfx.md](docs/powerfx.md) |
| Tables Dataverse : specs `tables/*.yaml`, `pp tables` | [docs/tables.md](docs/tables.md) |
| Vues et formulaires : `views/*.yaml`, `forms/*.yaml`, `pp views`, `pp forms` | [docs/views-forms.md](docs/views-forms.md) |
| Données Dataverse : `data/*.yaml` et `data/*.csv`, `pp data` | [docs/data.md](docs/data.md) |
| Références de connexion : `connections.yaml`, `pp connections` | [docs/connections.md](docs/connections.md) |
| Variables d'environnement : `variables.yaml`, `pp variables` | [docs/variables.md](docs/variables.md) |
| Flows Power Automate : `pp flows`, écriture du JSON, validation `flows-schema`, fiches de connecteurs | [docs/flows.md](docs/flows.md) |
| État et suite du projet | [ROADMAP.md](ROADMAP.md) |

## Structure

```
cli/          point d'entrée et commandes
core/         config projet, appels pac et pa, connexions, Web API Dataverse, solution, tables, vues/formulaires, apps model-driven, données, références de connexion, variables d'environnement, flows
components/   transformations par type de composant (canvas-app, flow)
validators/   validateurs, découverts automatiquement
engine/fx/    moteur Power Fx (.NET) : typage des formules, exécution locale des tests
reference/    schémas (pa.yaml, tables, vues, formulaires, mda, données, connexions, variables, tests), catalogue des contrôles, réglages des apps, référentiel flows (connecteurs, fonctions, built-ins), doc pac et Web API
templates/    fichiers copiés dans les projets : modèles de canvas app et de flows, exemples de specs (tables, vues, formulaires, mda, données, connexions, variables)
scripts/      régénération du référentiel (contrôles, flows), lanceur de tests (npm test), tests hors ligne et en ligne
_upstream/    sources externes, non versionnées
```

**Sources externes** : `_upstream/` contient des sources externes, ignorées par Git, à copier ou cloner après un clone du toolkit. Elles servent à régénérer le référentiel ou de référence pour le runtime ; le toolkit fonctionne sans elles.

- **Flows** : `reference/flows/functions.json` et `builtins.json` sont générés depuis [Azure/LogicAppsUX](https://github.com/Azure/LogicAppsUX) (MIT), cloné dans `_upstream/logic-apps/` ; `core/wdl/expression.mjs` en est un portage. Commandes de clone et de régénération : [reference/flows/UPSTREAM.md](reference/flows/UPSTREAM.md).
- **QA canvas** : les règles `QACHK-*` du validateur `pa-qa` viennent du plugin canvas-apps de [power-platform-skills](https://github.com/microsoft/power-platform-skills/tree/main/plugins/canvas-apps) (`references/QAChecks.md`), attendu dans `_upstream/canvas-apps/`.
- **Runtime** : `_upstream/` contient aussi `pp-runtimes` (`canvas/`, `database/`), référence pour le runtime local complet (serveur, recalcul, rendu) et DataWorld ([ROADMAP.md](ROADMAP.md)).

Le catalogue des contrôles (`reference/controls/`) ne vient pas de `_upstream/` : il est extrait du serveur MCP `canvas-authoring` ([reference/controls/README.md](reference/controls/README.md)).

**Validateur** : `validators/<id>/index.mjs` exporte `{ id, description, match(file), run(files, ctx) }` et renvoie des diagnostics `{ file, line, col?, severity, message, rule? }`, affichés au format `fichier:ligne:col: error: message [id/règle]`.

**Composant** : nécessaire uniquement pour transformer des fichiers autour du pull/pack. Hooks optionnels : `sourceOf`, `afterPull`, `beforePack` (voir `components/index.mjs`).

## Zed

`.zed/tasks.json` expose les commandes en tasks `PP: …` (`alt-shift-t`) : elles appellent `pp` du PATH, donc identiques sur tous les postes. `.zed/settings.json` associe 9 schémas YAML : pa.yaml (`*.pa.yaml`), tables, views, forms, mda, data, connections, variables et app-tests ; `pp init` les réécrit en chemins absolus vers l'installation du toolkit.
