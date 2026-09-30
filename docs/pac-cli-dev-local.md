# Power Platform en local : ce que permet la CLI PAC

> Cadrage initial, le 29/09/2026. Relevé fait sur **PAC 2.7.4** installée sur ce poste (une version plus récente existe : `pac install latest`).

## 1. TL;DR

- **Oui**, on peut piloter tout le cycle de vie d'une solution depuis le workspace : créer, récupérer (clone/sync), versionner dans Git, repackager, importer, publier et déployer.
- **Canvas apps** : le format source officiel est désormais le **`.pa.yaml`** (lisible et diffable). On peut l'éditer dans VS Code et repacker en `.msapp` (`pac canvas pack`, **en preview**). Mais **Power Apps Studio reste l'éditeur principal**. En pratique, on fait « Studio pour construire, Git pour versionner/relire/déployer », et le YAML à la main seulement pour des retouches.
- Pour du **vrai dev en IDE**, deux options *pro-code* existent dans la même CLI :
  - **Code apps** (`pac code`, preview) : une app React/Vite/TS développée 100 % en local, avec les connecteurs Power Platform, et poussée dans l'environnement.
  - **Composants PCF** (`pac pcf`) : des contrôles TypeScript réutilisables dans les canvas et les model-driven apps.
- La **solution Dataverse** sert de conteneur à tout, et c'est elle qu'on versionne et qu'on déploie.

## 2. Le poste actuel

| Outil | État |
|---|---|
| PAC CLI | 2.7.4 (`pac install latest` pour mettre à jour) |
| .NET SDK | 10.0.204 (nécessaire pour `dotnet build` des `.cdsproj`) |
| Git | 2.52 |
| Node / npm | 24.14 / 11.11 (pour PCF et Code apps) |
| VS Code | 1.128 + extensions `powerplatform-vscode` (Power Platform Tools), `powerfx`, `dataverse-devtools` |

Profils d'auth déjà présents (`pac auth list`) :

```
[1]     UNIVERSAL                user@contoso.com                            (pas d'env par défaut)
[2]  *  UNIVERSAL  Sandbox Perso dev@contoso.onmicrosoft.com             Développement  https://<org>.crm<N>.dynamics.com/
```

Le profil actif est le sandbox perso. C'est l'endroit idéal pour expérimenter.

## 3. Les commandes PAC, par famille

### Connexion et environnements
| Commande | Usage |
|---|---|
| `pac auth create/list/select/who` | Profils d'auth : interactif, device code, service principal (secret/cert), fédération GitHub/ADO, managed identity |
| `pac env list/select/who` | Lister les environnements et choisir celui par défaut |
| `pac env fetch` | Lancer une requête FetchXML sur Dataverse |
| `pac env list-settings/update-settings` | Paramètres de l'environnement |
| `pac admin …` | Admin tenant : créer, copier, sauvegarder ou restaurer des environnements, gérer les SPN, DLP, managed environments… |
| `pac tool maker/admin/prt/cmt/pd` | Ouvrir le portail maker, l'admin center, Plugin Registration Tool, Config Migration Tool ou Package Deployer |

### Solutions (le cœur du sujet ALM)
| Commande | Usage |
|---|---|
| `pac solution init` | Crée un **projet solution local** (`.cdsproj` + `src/`), buildable avec `dotnet build` |
| `pac solution clone` | Récupère une solution existante de l'environnement sous forme de projet local décompressé |
| `pac solution sync` | Met à jour le projet local avec l'état actuel de la solution en ligne (c'est le « pull ») |
| `pac solution export / import` | Échange de `.zip` avec l'environnement (managed ou unmanaged, fichier de settings, stage-and-upgrade…) |
| `pac solution unpack / pack` | SolutionPackager : passe du zip aux sources, et inversement |
| `pac solution add-solution-component` | Ajoute un composant existant à une solution en ligne |
| `pac solution add-reference` | Référence un projet PCF ou plugin dans le `.cdsproj` pour qu'il soit buildé avec la solution |
| `pac solution create-settings` | Génère le `deploymentSettings.json` (connection references et variables d'environnement par env cible) |
| `pac solution check` | Lance le **Solution Checker** (analyse statique) |
| `pac solution version / online-version` | Gère la version de la solution |
| `pac solution publish` | Publie toutes les personnalisations |

### Canvas apps
| Commande | Usage |
|---|---|
| `pac canvas list` | Lister les canvas apps |
| `pac canvas download` | Télécharger une app en `.msapp`, avec extraction possible |
| `pac canvas unpack --layout SourceCode` | Transforme le `.msapp` en sources `.pa.yaml` |
| ~~`pac canvas validate`~~ | Toujours listé dans l'aide, mais renvoie **« no longer supported »** (testé en 2.7.4). Remplacé ici par `scripts/validate-pa-yaml.mjs` (voir §7) |
| `pac canvas pack` | Reconstruit un `.msapp` à partir des sources (preview). L'app doit ensuite être **rouverte en édition dans Studio** pour être validée (avertissement pac) |
| `pac canvas create` | Génère une canvas app à partir d'un connecteur personnalisé |

> Le layout `Experimental` (ancien format `.fx.yaml`) est déprécié. On utilise **`SourceCode`**.

### Pro-code
| Commande | Usage |
|---|---|
| `pac code init/run/push/add-data-source/list-*` | **Code apps** (preview) : app web (React/Vite…) hébergée par Power Platform, qui accède aux connecteurs |
| `pac pcf init/push/version` | Composants **PCF** (TypeScript, field ou dataset) |
| `pac plugin init/push` | Plugins Dataverse en C# |
| `pac connector init/create/update/download` | Connecteurs personnalisés (OpenAPI + apiProperties), versionnables |
| `pac power-fx repl/run` | REPL Power Fx pour tester des formules en local (preview) |

### Autres briques low-code
| Commande | Usage |
|---|---|
| `pac model list/create/list-tables/genpage` | Model-driven apps |
| `pac pages download/upload/…` | Power Pages (site en fichiers, éditable en local) |
| `pac copilot …` | Agents Copilot Studio (templates, publish, **serveur MCP local** via `pac copilot mcp --run`) |
| `pac data export/import` | Données de référence (via CMT) |
| `pac package …` | Packages Package Deployer, pour déployer plusieurs solutions et des données |
| `pac pipeline list/deploy` | Déclencher les Pipelines Power Platform |
| `pac connection …` | Connexions Dataverse |

## 4. Workflow type : une canvas app dans une solution, depuis le workspace

### 4.1 Mise en place (une seule fois)

```powershell
# Se connecter et choisir l'environnement de dev
pac auth create --name dev-sandbox --environment https://<org>.crm<N>.dynamics.com/
pac auth select --name dev-sandbox
pac env who
```

**Créer la solution.** Deux façons de faire :

- **A. Côté environnement (recommandé pour démarrer)** : dans le maker portal (`pac tool maker`), créer le publisher (préfixe, par ex. `syd`) et une solution unmanaged, puis :
  ```powershell
  pac solution clone --name MaSolution --outputDirectory .\solutions --packagetype Both
  ```
- **B. Côté local d'abord** :
  ```powershell
  pac solution init --publisher-name SYD --publisher-prefix syd --outputDirectory .\solutions\MaSolution
  dotnet build .\solutions\MaSolution        # produit bin\Debug\MaSolution.zip
  pac solution import --path .\solutions\MaSolution\bin\Debug\MaSolution.zip
  ```

### 4.2 Boucle de développement

1. **Construire l'app dans Power Apps Studio**, créée *depuis la solution* pour qu'elle en fasse partie. Studio reste le seul vrai éditeur visuel : pas de designer dans VS Code.
2. **Rapatrier en local** :
   ```powershell
   pac solution sync --solution-folder .\solutions\MaSolution
   ```
   L'app arrive en binaire dans `src\CanvasApps\<nom>_DocumentUri.msapp` (vérifié). Pour obtenir du YAML lisible (un fichier `Src\<Écran>.pa.yaml` par écran, plus `App.pa.yaml`) :
   ```powershell
   pac canvas unpack --msapp <chemin>.msapp --sources .\apps\MonApp --layout SourceCode
   ```
3. **Versionner** (si les sources de l'app doivent l'être) : dans un repo dédié à l'app ou au projet, pas dans ce workspace (§6). On versionne les sources décompressées, pas les zip.
4. *(Optionnel)* **Retoucher le YAML dans VS Code** (formules Power Fx, propriétés, écrans), puis :
   ```powershell
   pac canvas pack --sources .\apps\MonApp --msapp <chemin>.msapp --overwrite
   ```
5. **Pousser vers l'environnement** :
   ```powershell
   dotnet build .\solutions\MaSolution          # ou: pac solution pack --zipfile out\MaSolution.zip --folder .\solutions\MaSolution\src
   pac solution import --path <zip> --publish-changes
   ```

### 4.3 Qualité et déploiement vers les autres environnements

```powershell
pac solution check --path <zip> --geo Europe --outputDirectory .\out\checker
pac solution create-settings --solution-folder .\solutions\MaSolution --settings-file .\config\test.settings.json
pac solution version --buildversion <n>                             # à lancer dans le dossier du .cdsproj
dotnet build .\solutions\MaSolution -c Release                     # zip managed/unmanaged selon SolutionPackageType dans le .cdsproj
pac solution import --environment <url-test> --path <zip-managed> --settings-file .\config\test.settings.json
```

Toutes ces commandes peuvent tourner en CI (GitHub Actions `microsoft/powerplatform-actions`, ou les Power Platform Build Tools pour Azure DevOps), avec un **service principal** (`pac auth create --applicationId … --clientSecret … --tenant …`, ou fédération OIDC `--githubFederated`).

## 5. Ce que ça implique, et les limites à connaître

- **La canvas app n'est pas du code au sens propre.** Le YAML est lisible, diffable et relisible en PR, mais :
  - `pack` depuis le YAML est en **preview**. Des modifications lourdes à la main peuvent casser l'app ou être réécrites par Studio. À réserver aux retouches ciblées.
  - Il n'y a pas de merge sûr si deux personnes modifient la même app en parallèle. Mieux vaut « une app = un owner à la fois », ou découper avec des **component libraries**.
  - Pas d'exécution en local : pour tester, il faut importer puis lancer l'app dans l'environnement.
- **Dans une solution, le `.msapp` reste un binaire.** Pour obtenir un diff lisible, il faut ajouter l'étape `canvas unpack`, à scripter dans le workflow.
- **Environnements** : il faut un environnement de dev Dataverse par dev (ou partagé), puis des environnements test et prod. Côté dev on travaille en **unmanaged**, on déploie en **managed**.
- **Connexions** : utiliser des *connection references* et des *environment variables* dans la solution. Sinon, l'import dans un autre environnement casse. Le `deploymentSettings.json` les renseigne pour chaque environnement.
- **Licences** : les Code apps et la plupart des connecteurs utiles demandent des licences Premium côté utilisateurs. Les Code apps doivent aussi être activées sur l'environnement.
- **Git natif Power Platform** : Microsoft propose aussi une intégration Git directement dans les solutions (connexion à Azure DevOps). C'est une alternative ou un complément au couple `sync` + Git manuel. **À vérifier** : périmètre et disponibilité sur notre tenant.

## 6. Structure du workspace

Le repo contient **l'outillage** (scripts, config, doc, schéma), pas les apps. `solutions/` et `apps/` sont des **données de travail locales**, recréées par `pull` et ignorées par Git. Leur source de vérité reste l'environnement Dataverse. Pour versionner une solution livrée, il faudra un repo dédié par projet, ou l'intégration Git native (§5).

```
power_workspace/
├─ docs/                      # cette doc, conventions            (versionné)
├─ scripts/                   # pp.ps1, validate-pa-yaml.mjs       (versionné)
├─ tools/                     # schéma pa.yaml                     (versionné)
├─ config/                    # workspace.json : solution, envs    (versionné)
├─ .zed/                      # tasks + schéma YAML pour Zed       (versionné)
├─ solutions/<Solution>/      # pac solution clone/sync            (ignoré)
├─ apps/<App>/                # canvas décompressée en .pa.yaml    (ignoré)
└─ out/                       # zip, logs, checker                 (ignoré)
```

## 7. Ce qui est en place dans ce workspace (Zed)

Toute la logique est dans **`scripts/pp.ps1`**, un script PowerShell qui ne dépend d'aucun éditeur. Il se lance aussi à la main ou en CI, et lit sa configuration dans **`config/workspace.json`** (solution active, URL des environnements, région du checker).

| Action | Effet |
|---|---|
| `status` | Profil pac et environnement ciblé |
| `pull` | `clone` au premier lancement, `sync` ensuite, puis `canvas unpack` de chaque app vers `apps/<nom>/` |
| `validate [-File f]` | Syntaxe YAML + schéma officiel pa.yaml v3.0 (`tools/pa.schema.yaml`). Lancé automatiquement avant `pack`, `push` et `check` |
| `pack [-File f]` | Repacke les canvas depuis le YAML (toutes, ou seulement celle qui contient `f`), puis `solution pack` vers `out/<solution>.zip` |
| `push [-Env dev]` | `pack`, puis import et publish |
| `check` | `pack`, puis Solution Checker (résultats dans `out/checker`) |
| `maker` | Ouvre le maker portal sur l'environnement |

Dans Zed, **`.zed/tasks.json`** expose ces actions sous forme de tasks `PP: …` :
- `alt-shift-t` (ou `task: spawn` dans la palette) ouvre la liste, on tape « PP » ;
- `alt-t` relance la dernière task.

Zed ne permet pas d'ajouter des boutons personnalisés dans la barre d'outils (ni la config, ni les extensions ne le permettent). L'équivalent le plus proche est un raccourci par task dans le `keymap.json` utilisateur :

```json
{
  "context": "Workspace",
  "bindings": {
    "alt-p alt-l": ["task::Spawn", { "task_name": "PP: Pull (env → local, décompresse les canvas)" }],
    "alt-p alt-p": ["task::Spawn", { "task_name": "PP: Push vers dev (pack + import + publish)" }]
  }
}
```

**Validation du YAML** : `pac canvas pack` **n'analyse pas** le YAML, il l'emballe tel quel, et les erreurs n'apparaissent qu'à l'ouverture dans Studio (erreur `PA1001 … YamlInvalidSyntax`). Deux garde-fous ont donc été ajoutés :
- `scripts/validate-pa-yaml.mjs` (Node : `yaml` + `ajv`, `npm install` une fois) vérifie la syntaxe puis le schéma. Le schéma Microsoft contient une regex invalide, que le script neutralise au chargement.
- `.zed/settings.json` associe le schéma aux fichiers `*.pa.yaml` dans le serveur YAML de Zed, pour avoir la validation et l'autocomplétion pendant la frappe.

Piège classique : en YAML, une valeur non quotée ne doit pas contenir « `: ` » (deux-points + espace). `Text: ="A : B"` est donc invalide. Il faut reformuler, ou passer en bloc `Text: |-` avec la formule à la ligne suivante.

**Autres pièges constatés :**
- **pac renvoie le code 0 même quand une commande échoue** (vérifié en 2.7.4 sur `solution export` et `solution import`). `pp.ps1` surveille donc aussi les lignes `Error:` de la sortie. En CI, ne pas se fier au seul code retour.
- **`AppLeaseConflict`** : l'import d'une canvas échoue si l'app est ouverte en édition dans Studio (verrou d'édition). Il faut fermer l'onglet Studio avant de lancer `push`.

**Pourquoi pas l'extension VS Code ?** *Power Platform Tools* apporte surtout un panneau graphique : profils d'auth, environnements, liste des solutions, un terminal pac intégré, et beaucoup de choses pour Power Pages. Elle **n'automatise pas** le cycle pull → unpack → pack → import d'une canvas. Ces scripts ne la réinventent donc pas : ils ajoutent la partie qui manque, et ils restent réutilisables en CI.

**Testé les 29 et 30/09/2026** sur une solution canvas de test : `status`, `pull`, `validate`, `pack` et `push` fonctionnent. Un écran entier ajouté en YAML s'ouvre correctement dans Studio.

**Mise en route** : `npm install`, puis copier `config/workspace.example.json` en `config/workspace.json` (fichier ignoré par Git) et y renseigner sa solution et ses environnements.

## 8. Prochaines étapes suggérées

1. `pac install latest` pour mettre la CLI à jour.
2. Créer un publisher et une solution de test sur le sandbox de dev, avec une canvas app minimale.
3. Dérouler le cycle `clone`, `unpack`, `commit`, retouche YAML, `pack`, `import` pour valider le round-trip en vrai.
4. Écrire `scripts/pull.ps1` et `scripts/push.ps1`.
5. En parallèle, faire un POC **Code app** (`pac code init`) pour comparer avec la canvas sur l'aspect « dev en IDE ».
6. Plus tard : CI GitHub/ADO avec un service principal, et le Solution Checker en gate.
