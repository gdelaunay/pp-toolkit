<div align="center">

<img src="assets/canvas.svg" alt="Canvas" width="72" height="72" />
<img src="assets/dataworld.svg" alt="Dataverse" width="72" height="72" />
<img src="assets/flow.svg" alt="Flow" width="72" height="72" />

# pp-toolkit

**CLI `pp` pour développer des solutions Power Platform en local : orchestration de `pac`, validation statique des sources et référentiel technique (schémas, doc `pac`).**

[![CI](https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/actions/workflows/ci.yml/badge.svg)](https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/actions)
[![Workflow de release](https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/actions/workflows/release.yml/badge.svg)](https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/releases)
[![Paquet](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fforgejo.gdelaunay.fr%2Fapi%2Fv1%2Fpackages%2Fgdelaunay%3Ftype%3Dnpm%26q%3Dpp-toolkit&query=%24%5B0%5D.version&label=%40gdelaunay%2Fpp-toolkit&logo=npm&color=cb3837)](https://forgejo.gdelaunay.fr/gdelaunay/-/packages/npm/@gdelaunay%2Fpp-toolkit)
[![Node](https://img.shields.io/badge/node-%E2%89%A5%2022.2-b8bb26)](https://nodejs.org)

[**English**](https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/src/branch/main/README.en.md) · [**Démarrage**](#démarrage) · [**Commandes**](#commandes) · [**Documentation**](#documentation-des-modules) · [**Dépannage**](#dépannage) · [**Changelog**](CHANGELOG.md) · [**Télécharger**](https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/releases) · [**Packages npm**](https://forgejo.gdelaunay.fr/gdelaunay/-/packages/npm/@gdelaunay%2Fpp-toolkit)

</div>

---

Le toolkit s'installe globalement via npm (une fois par machine). Un projet correspond à une solution Power Platform. Il démarre d'un repo vide : `pp init` y crée `pp.config.json`, puis `pp pull` exporte la solution de l'environnement et en extrait les sources dans `solutions/`.

```
mon-projet/            repo Git du projet
  pp.config.json       solution et environnements, écrit par pp init
  pp.local.json        compte pac du projet sur ce poste, ignoré par Git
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

- [Node.js 22.2+](https://nodejs.org/fr/download)
- [Power Platform CLI](https://learn.microsoft.com/power-platform/developer/cli/introduction) (`pac`)
- [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli) (`az`) : `pp tables`, `pp data` et tables des canvas apps
- [Runtime .NET 10](https://dotnet.microsoft.com/download) ou plus récent : validation des formules Power Fx (moteur livré compilé)

`pp init` vérifie leur présence. Le toolkit s'appuie sur deux comportements non documentés de `pac` : son fichier de profils (`authprofiles_v2.json`, repli sur `pac auth who`) et les erreurs signalées par une ligne `Error:` malgré un code de sortie 0. Une mise à jour de `pac` peut les changer.

## Installation

Une fois par machine (Node 22.2+) :

```
npm config set "@gdelaunay:registry" https://forgejo.gdelaunay.fr/api/packages/gdelaunay/npm/
npm install -g @gdelaunay/pp-toolkit
```

Le scope `@gdelaunay` vient du registry Forgejo, le reste de npmjs. Mise à jour : `npm update -g @gdelaunay/pp-toolkit`. `pp --version` affiche la version installée.

Puis dans le repo du projet (nouveau dossier, `git init` fait) : `pp init`.

**Langue** : messages, exemples écrits par `pp init` et tasks Zed en français ou en anglais. `PP_LANG=fr` ou `PP_LANG=en`, sinon la langue du système (anglais si ce n'est pas le français).

`init` demande le profil pac, l'environnement et la solution (existante, ou nouvelle avec un éditeur de l'environnement ou créé à la volée, ce qui demande `az`), puis génère `pp.config.json` :

```json
{
  "solution": "MaSolution",
  "environments": { "dev": "https://<org>.crm<N>.dynamics.com/" },
  "checkerGeo": "France"
}
```

Environnement à une adresse locale (`http://localhost:5555`, DataWorld) : `pp data` l'appelle sans jeton az.

`pp.local.json` (ignoré par Git) porte le compte du profil pac du projet sur ce poste : `{ "pac": { "user": "moi@client.com", "tenant": "<tenant id>" } }`. Écrit par `init` ; dans un projet cloné, par la première commande en ligne qui réussit, avec le profil actif. Le profil pac actif est global à la machine : chaque commande resélectionne celui du projet s'il en est actif un autre. Deux projets de comptes différents, dans deux terminaux, se le disputent : lancer leurs commandes l'une après l'autre. `pp connections link` change de même le compte de la CLI `pa`, puis le rétablit.

## Démarrage

Cycle de travail type, dans le repo du projet :

1. `pp init` : profil pac, environnement, solution ; propose un premier `pull`.
2. `git commit` : point de départ propre.
3. Modifier les sources : `apps/<App>/Src/*.pa.yaml`, `tables/*.yaml`, `views/`, `forms/`, `data/`…
4. `pp validate` : les erreurs apparaissent avant tout envoi.
5. Modules Dataverse : `pp tables` affiche le plan, `pp tables push` l'applique (de même pour `views`, `forms`, `mda`, `data`, `connections`, `variables`).
6. `pp push` : pack, import et publication de la solution dans `dev`.
7. Ouvrir chaque canvas app modifiée dans Power Apps Studio, l'enregistrer et la publier (exigence de pac pour une app packée depuis le YAML).
8. `git commit`, puis `pp pull` : récupère ce que Studio et le maker ont changé.

### Committer avant de tirer

`pp pull` remplace `solutions/<nom>/`, `apps/` et `libraries/` par le contenu de l'environnement : une modification locale qui n'a pas été poussée est perdue. Il demande confirmation s'il voit du travail non committé dans ces dossiers. Les pull des modules (`pp tables pull`, `pp views pull`…) réécrivent les YAML et demandent confirmation avant d'en retirer un élément ; `pp data pull <table>` remplace les enregistrements du fichier sans confirmation. Committer avant tout pull permet de relire l'écart avec `git diff` et de revenir en arrière.

## Commandes

`pp <commande> [--env dev] [--solution X] [--file f] [--root dir] [--yes]`

| Commande | Effet |
|---|---|
| `init [dossier]` | Interactif : profil pac, environnement, solution (existante ou nouvelle) ; écrit `pp.config.json`, `pp.local.json`, la config éditeur et des exemples de specs, complète le `.gitignore`, puis propose un `pull` |
| `status` | Profil pac, compte az, solution et environnement ciblés |
| `pull` | `clone` puis `sync` de la solution ; décompresse les canvas dans `apps/<nom>/` et les bibliothèques de composants dans `libraries/<nom>/`. Demande confirmation si `solutions/`, `apps/` ou `libraries/` portent du travail non committé (`--yes` passe outre) |
| `validate [chemins…]` | Lance les validateurs (tout le projet, chemins donnés ou composant de `--file`) |
| `pack` | `validate`, repack des canvas, puis `out/<solution>.zip`. `--file` limite au composant concerné |
| `push` | `pack`, puis import et publish sur `--env`, après confirmation avec l'URL visée (`--yes` passe outre, sauf hors de `dev`) |
| `check` | `pack`, puis Solution Checker (`out/checker`) |
| `tables [push\|pull]` | Tables, colonnes, choix, lookups, clés : push crée ou met à jour dans la solution puis régénère les tables touchées dans les apps qui les utilisent, pull récupère dans `tables/*.yaml` ([docs/fr/tables.md](docs/fr/tables.md)) |
| `views [push\|pull]`, `forms [push\|pull]` | Vues publiques et formulaires principaux : push complète sans écraser les réglages maker, pull récupère dans le YAML ([docs/fr/views-forms.md](docs/fr/views-forms.md)) |
| `mda [push]` | Apps model-driven : push crée ou met à jour l'app, son sitemap (généré) et ses composants ([docs/fr/model-apps.md](docs/fr/model-apps.md)) |
| `apps [sync\|add-table\|tests\|new\|export]` | Canvas apps : `sync` applique tables, réglages, tests et composants des bibliothèques au `.msapr`, `add-table` ajoute des tables, `tests` gère et joue les tests Test Studio, `new` crée une app, `export` écrit son package hors solution ([docs/fr/canvas.md](docs/fr/canvas.md), [docs/fr/tests.md](docs/fr/tests.md)) |
| `libraries new <Nom>` | Crée une bibliothèque de composants vide dans la solution ([docs/fr/canvas.md](docs/fr/canvas.md#bibliothèques-de-composants)) |
| `data [push\|pull\|query]` | Enregistrements : push/pull via `data/*.yaml\|csv`, `query <table>` affiche ([docs/fr/data.md](docs/fr/data.md)) |
| `connections [push\|pull\|link]` | Références de connexion : push/pull via `connections.yaml`, `link` lie chaque référence à une connexion existante ou créée avec `pa` ([docs/fr/connections.md](docs/fr/connections.md)) |
| `variables [push\|pull]` | Variables d'environnement : push crée ou met à jour définitions (solution) et valeurs (`--env`), pull récupère dans le YAML ([docs/fr/variables.md](docs/fr/variables.md)) |
| `flows [new\|activate\|connectors]` | Flows de la solution : sans action, état et références pas prêtes ; `new` crée depuis un template, `activate` active après vérification des références, `connectors` récupère les fiches de connecteurs ([docs/fr/flows.md](docs/fr/flows.md)) |
| `maker` | Ouvre le maker portal sur l'environnement |

Les commandes `push`/`pull` comparent les YAML à l'environnement ou à la solution et affichent un plan. `--yes` saute la confirmation, `--destructive` supprime aussi ce qui manque dans le YAML. Hors de l'environnement `dev`, la cible est rappelée, et `--yes` est refusé dès qu'il y a des suppressions (ainsi que pour `pp push`) : confirmation à la main, dans un terminal. Détails par module : docs ci-dessous.

Toute erreur de validation bloque `pack`, `push`, `check` et les push des modules.

Les commandes en ligne vérifient le profil pac (`pac auth create` si manquant) et, pour les modules Dataverse, `az login` dans le tenant du profil ; `connections link` utilise `pa auth login` (CLI Power Apps, embarquée dans le toolkit).

## Documentation des modules

| Module | Doc |
|---|---|
| Canvas apps : cycle de travail, validateurs, tables Dataverse des apps, bibliothèques de composants | [docs/fr/canvas.md](docs/fr/canvas.md) |
| Tests Test Studio : `apps/<App>/tests/*.yaml`, `pp apps tests` (dont exécution locale) | [docs/fr/tests.md](docs/fr/tests.md) |
| Formules Power Fx : validateur `pa-formulas`, moteur `engine/fx/`, exécution locale des tests | [docs/fr/powerfx.md](docs/fr/powerfx.md) |
| Tables Dataverse : specs `tables/*.yaml`, `pp tables` | [docs/fr/tables.md](docs/fr/tables.md) |
| Vues et formulaires : `views/*.yaml`, `forms/*.yaml`, `pp views`, `pp forms` | [docs/fr/views-forms.md](docs/fr/views-forms.md) |
| Données Dataverse : `data/*.yaml` et `data/*.csv`, `pp data` | [docs/fr/data.md](docs/fr/data.md) |
| Références de connexion : `connections.yaml`, `pp connections` | [docs/fr/connections.md](docs/fr/connections.md) |
| Variables d'environnement : `variables.yaml`, `pp variables` | [docs/fr/variables.md](docs/fr/variables.md) |
| Flows Power Automate : `pp flows`, écriture du JSON, validation `flows-schema`, fiches de connecteurs | [docs/fr/flows.md](docs/fr/flows.md) |

## Dépannage

| Message | Que faire |
|---|---|
| `Runtime .NET 10 ou plus récent introuvable`, formules non vérifiées | Installer le runtime .NET (le SDK n'est pas nécessaire). `dotnet` est cherché dans `DOTNET_ROOT`, le PATH, `%LOCALAPPDATA%\Microsoft\dotnet` puis `~/.dotnet`. Tant que les formules ne sont pas vérifiées, `pack` et `push` sont bloqués |
| `Aucun profil pac pour <compte>` | `pac auth create --tenant <tenant>` pour ce compte. Si `pp.local.json` porte le compte de quelqu'un d'autre, le supprimer : la commande suivante retient le profil pac actif |
| `Jeton az indisponible`, `Pas de session az valide` | `az login --allow-no-subscriptions --tenant <tenant>` ; `pp status` affiche le tenant du projet |
| `SELF_SIGNED_CERT_IN_CHAIN` (proxy d'entreprise) | Le toolkit ajoute les certificats du système à ceux de Node quand Node le permet ; sinon, `NODE_EXTRA_CA_CERTS` vers le certificat de l'autorité du proxy |
| `Confirmation impossible hors terminal : relance avec --yes` | Lancer la commande dans un terminal, ou ajouter `--yes` (refusé hors de `dev` pour `pp push` et les suppressions) |
| `Le pull précédent a été interrompu` | Accepter la restauration proposée : elle remet la solution telle qu'avant ce pull |
| `CLI pa absente`, `CLI pa non connectée` | Réinstaller le toolkit ; `pa auth login` pour la connexion |

## Structure

```
cli/          point d'entrée et commandes
core/         config projet, appels pac et pa, connexions, Web API Dataverse, solution, tables, vues/formulaires, apps model-driven, données, références de connexion, variables d'environnement, flows
components/   transformations par type de composant (canvas-app, flow)
validators/   validateurs, découverts automatiquement
engine/fx/    hôte .NET du moteur Pp.Canvas : politique de rapport, exécution locale des tests ; compilé dans dist/ (npm run build:engine, automatique avant chaque pack ; restaure Pp.Canvas et le fork Power Fx sur le feed NuGet Forgejo)
reference/    schémas (pa.yaml, tables, vues, formulaires, mda, données, connexions, variables, tests), catalogue des contrôles, réglages des apps, référentiel flows (connecteurs, fonctions, built-ins), doc pac et Web API
templates/    fichiers copiés dans les projets : modèles de canvas app et de flows, exemples de specs (tables, vues, formulaires, mda, données, connexions, variables) ; variante anglaise en .en (exemple.en.yaml)
i18n/         traduction anglaise des messages (en.json, clés : texte français du code)
docs/         documentation des modules, fr/ et en/
scripts/      régénération du référentiel (contrôles, flows), lanceur de tests (npm test), tests hors ligne et en ligne
_upstream/    sources externes, non versionnées
sandbox/      projet de test local, non versionné : pp --root sandbox (ou pp depuis sandbox/)
```

**Sources externes** : `_upstream/` contient des sources externes, ignorées par Git, à copier ou cloner après un clone du toolkit. Elles servent à régénérer le référentiel ou de référence pour le runtime ; le toolkit fonctionne sans elles.

- **Flows** : `reference/flows/functions.json` et `builtins.json` sont générés depuis [Azure/LogicAppsUX](https://github.com/Azure/LogicAppsUX) (MIT), cloné dans `_upstream/logic-apps/` ; `core/wdl/expression.mjs` en est un portage. Commandes de clone et de régénération : [reference/flows/UPSTREAM.md](reference/flows/UPSTREAM.md).
- **QA canvas** : les règles `QACHK-*` du validateur `pa-qa` viennent du plugin canvas-apps de [power-platform-skills](https://github.com/microsoft/power-platform-skills/tree/main/plugins/canvas-apps) (`references/QAChecks.md`), attendu dans `_upstream/canvas-apps/`.
- **Runtime** : `_upstream/` contient aussi `pp-runtimes` (`canvas/`, `database/`), produit du runtime complet (serveur, recalcul, rendu) et DataWorld ; la sémantique canvas commune aux deux est la bibliothèque `Pp.Canvas` (NuGet Forgejo, [doc](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas/src/branch/main/docs/fr/README.md)).

Le catalogue des contrôles ne vient pas de `_upstream/` : `controls.json` est livré par le paquet [Pp.Canvas](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas) (contentFiles, copiés dans `engine/fx/dist/` à la compilation) ; il ne reste dans `reference/controls/` que `app-screen.json`, copie synchronisée de la ressource embarquée, sans voie fichier ([documentation](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas/src/branch/main/docs/fr/reference.md)) : la lib produit, le toolkit lit.

**Validateur** : `validators/<id>/index.mjs` exporte `{ id, description, match(file), run(files, ctx) }` et renvoie des diagnostics `{ file, line, col?, severity, message, rule? }`, affichés au format `fichier:ligne:col: error: message [id/règle]`.

**Composant** : nécessaire uniquement pour transformer des fichiers autour du pull/pack. Hooks optionnels : `sourceOf`, `afterPull`, `beforePack` (voir `components/index.mjs`).

## Zed

`.zed/tasks.json` (en anglais : `tasks.en.json`, copié par `pp init` sous le nom `tasks.json`) expose les commandes en tasks `PP: …` (`alt-shift-t`) : elles appellent `pp` du PATH, donc identiques sur tous les postes. `.zed/settings.json` associe 9 schémas YAML : pa.yaml (`*.pa.yaml`), tables, views, forms, mda, data, connections, variables et app-tests ; `pp init` les réécrit en chemins absolus vers l'installation du toolkit.

## Publication (mainteneurs)

Release : passer la section `[Non publié]` de `CHANGELOG.md` (et `[Unreleased]` de `CHANGELOG.en.md`) sous le numéro de version et la committer, puis (`npm version` bumpe package.json, committe et tague) :

```
npm version patch|minor|major
git push --follow-tags
```

Le tag `v*` déclenche [release.yml](.forgejo/workflows/release.yml) : vérification que l'étiquette égale la version du `package.json` et suite de tests, `npm publish` vers le [registre npm Forgejo](https://forgejo.gdelaunay.fr/gdelaunay/-/packages) (jeton `NPM_TOKEN` en secret du dépôt), puis création de la release du tag avec le `.tgz` en archive. Rien d'autre à faire : le registre est le canal d'installation, l'asset ne sert qu'à la traçabilité.

Publier depuis son poste (à éviter, la CI le fait) : token Forgejo (Settings → Applications, permission package Read and Write) puis `npm config set //forgejo.gdelaunay.fr/api/packages/gdelaunay/npm/:_authToken=<TOKEN>`. `npm whoami` ne fonctionne pas sur Forgejo (endpoint non implémenté) : le premier `npm publish` sert de test du token.

---

<sub>Projet indépendant, non affilié à Microsoft ni approuvé par Microsoft. Les formats et comportements de Power Apps qu'il prend en charge ont été relevés par observation (fichiers exportés, résultats dans Studio), pour l'interopérabilité. Microsoft, Power Platform, Power Apps, Power Automate et Dataverse sont des marques du groupe Microsoft.</sub>
