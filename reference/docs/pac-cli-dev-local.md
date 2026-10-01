# Power Platform en local : ce que permet la CLI PAC

> Relevé sur **PAC 2.12.2** (01/10/2026). Les comportements marqués « vérifié » ont été testés sur un environnement de dev avec une solution canvas. Version installée : `pac` (sans argument) l'affiche en tête.

## 1. TL;DR

- **Oui**, on peut piloter tout le cycle de vie d'une solution en local : créer, récupérer (clone/sync), versionner dans Git, repackager, importer, publier et déployer.
- **Canvas apps** : le format source officiel est le **`.pa.yaml`** (lisible et diffable). On peut l'éditer dans un IDE et repacker en `.msapp` (`pac canvas pack` et `unpack`, **en preview**). Mais **Power Apps Studio reste l'éditeur principal**. En pratique, on fait « Studio pour construire, Git pour versionner/relire/déployer », et le YAML à la main seulement pour des retouches.
- Pour du **vrai dev en IDE**, deux options *pro-code* :
  - **Code apps** (preview) : une app React/Vite/TS développée 100 % en local, avec les connecteurs Power Platform, et poussée dans l'environnement. Microsoft recommande désormais la **CLI npm Power Apps** plutôt que `pac code` (voir §3).
  - **Composants PCF** (`pac pcf`) : des contrôles TypeScript réutilisables dans les canvas et les model-driven apps.
- **Copilot Studio** se développe aussi en local depuis 2.12 : `pac copilot clone/pull/push` (voir §2).
- La **solution Dataverse** sert de conteneur à tout, et c'est elle qu'on versionne et qu'on déploie.

## 2. Nouveautés depuis 2.7.4

Comparaison des aides `pac` 2.7.4 et 2.12.2 (vérifié). Les options des commandes de solution et de canvas n'ont pas changé : un outillage écrit pour 2.7.4 fonctionne tel quel.

**Utile pour le dev local :**
- **`pac copilot init/clone/pull/push/pack`** : un agent Copilot Studio devient un dossier de travail local, synchronisé avec l'environnement et packageable en solution. Même logique que `solution clone/sync` pour les solutions.
- **`pac tool init-skills`** : extrait les définitions de « skills » IA de pac (un dossier Markdown par groupe de commandes, par défaut dans `.github/skills`). Elles servent à donner à un assistant IA la doc à jour de toutes les commandes. Elles indiquent aussi que pac peut se lancer **sans installation** via .NET : `dnx Microsoft.PowerApps.CLI.Tool --yes <commande>`, pratique en CI.
- **`pac auth token`** : affiche un jeton d'accès à l'API Power Platform pour le profil actif, pour appeler les API REST directement depuis un script.
- **`pac code`** affiche maintenant : « For the latest features and improvements, use the npm-based Power Apps CLI instead » (https://aka.ms/pacodeapps).

**Administration et gouvernance (nouveaux groupes, tous en preview)** : `environment-management` (cycle de vie des environnements, groupes, reprise après sinistre), `authorization` (RBAC), `governance` (politiques par règles), `licensing` (capacité, facturation), `power-pages` (WAF, domaines, certificats, scans de sécurité), `power-apps` / `power-automate` (inventaire admin des apps, flows et exécutions), `resource-query` (requêtes KQL sur tout le tenant), `analytics` (recommandations de l'advisor), `copilot-studio`, `connectivity`, `app-management`, `dynamics` (Finance & Operations), `user-management`, `workflows-agent`. Plus `admin query`, `env features`, `package compile`.

**Retiré :**
- `pac test run` a disparu.
- `pac canvas validate` n'apparaît plus dans l'aide. La commande existe encore, mais répond toujours « no longer supported » (vérifié).
- `pac copilot init-skills` est devenu `pac tool init-skills`.

## 3. Les commandes PAC, par famille

### Connexion et environnements
| Commande | Usage |
|---|---|
| `pac auth create/list/select/who` | Profils d'auth : interactif, device code, service principal (secret/cert), fédération GitHub/ADO, managed identity |
| `pac auth token` | Jeton d'accès à l'API Power Platform du profil actif |
| `pac env list/select/who` | Lister les environnements et choisir celui par défaut |
| `pac env fetch` | Lancer une requête FetchXML sur Dataverse |
| `pac env list-settings/update-settings` | Paramètres de l'environnement |
| `pac admin …` | Admin tenant : créer, copier, sauvegarder ou restaurer des environnements, gérer les SPN, DLP, managed environments… (voir aussi les groupes d'admin en preview, §2) |
| `pac tool maker/admin/prt/cmt/pd` | Ouvrir le portail maker, l'admin center, Plugin Registration Tool, Config Migration Tool ou Package Deployer |
| `pac tool init-skills` | Extraire les skills IA de pac (doc des commandes pour un assistant) |

### Solutions (le cœur du sujet ALM)
| Commande | Usage |
|---|---|
| `pac solution init` | Crée un **projet solution local** (`.cdsproj` + `src/`), buildable avec `dotnet build` |
| `pac solution clone` | Récupère une solution existante de l'environnement sous forme de projet local décompressé |
| `pac solution sync` | Met à jour le projet local avec l'état actuel de la solution en ligne (c'est le « pull ») |
| `pac solution export / import` | Échange de `.zip` avec l'environnement (managed ou unmanaged, fichier de settings, stage-and-upgrade…) |
| `pac solution unpack / pack` | SolutionPackager : passe du zip aux sources, et inversement |
| `pac solution list / delete / upgrade` | Lister, supprimer une solution, appliquer un upgrade en attente |
| `pac solution add-solution-component` | Ajoute un composant existant à une solution en ligne |
| `pac solution add-reference` | Référence un projet PCF ou plugin dans le `.cdsproj` pour qu'il soit buildé avec la solution |
| `pac solution add-license` | Ajoute les infos de licence et de plan à la solution |
| `pac solution create-settings` | Génère le `deploymentSettings.json` (connection references et variables d'environnement par env cible) |
| `pac solution check` | Lance le **Solution Checker** (analyse statique) |
| `pac solution version / online-version` | Gère la version de la solution |
| `pac solution publish` | Publie toutes les personnalisations |

### Canvas apps
| Commande | Usage |
|---|---|
| `pac canvas list` | Lister les canvas apps |
| `pac canvas download` | Télécharger une app en `.msapp`, avec extraction possible |
| `pac canvas unpack --layout SourceCode` | Transforme le `.msapp` en sources `.pa.yaml` (preview) |
| `pac canvas pack` | Reconstruit un `.msapp` à partir des sources (preview). L'app doit ensuite être **rouverte en édition dans Studio** pour être validée (avertissement pac) |
| `pac canvas create` | Génère une canvas app à partir d'un connecteur personnalisé |
| ~~`pac canvas validate`~~ | Retiré (voir §2). Il faut valider le YAML soi-même : syntaxe + [schéma officiel](../schemas/pa.schema.yaml) |

> Le layout `Experimental` (ancien format `.fx.yaml`) est déprécié et sera retiré. On utilise **`SourceCode`**.

### Pro-code
| Commande | Usage |
|---|---|
| `pac code init/run/push/add-data-source/list-*` | **Code apps** (preview) : app web (React/Vite…) hébergée par Power Platform, qui accède aux connecteurs. Pour les dernières fonctionnalités, Microsoft oriente vers la CLI npm |
| `pac pcf init/push/version` | Composants **PCF** (TypeScript, field ou dataset) |
| `pac plugin init/push` | Plugins Dataverse en C# |
| `pac connector init/create/update/download` | Connecteurs personnalisés (OpenAPI + apiProperties), versionnables |
| `pac modelbuilder build` | Génère des classes typées pour les tables et API Dataverse |
| `pac power-fx repl/run` | REPL Power Fx pour tester des formules en local (preview) |

### Autres briques low-code
| Commande | Usage |
|---|---|
| `pac model list/create/list-tables/genpage` | Model-driven apps |
| `pac pages download/upload/…` | Power Pages : site en fichiers, éditable en local. `download-code-site` / `upload-code-site` pour les sites en code, `bootstrap-migrate` pour passer de Bootstrap 3 à 5 |
| `pac copilot init/clone/pull/push/pack` | Agents Copilot Studio en dossier local, synchronisé avec l'environnement |
| `pac copilot mcp` | Serveur MCP local |
| `pac data export/import` | Données de référence (via CMT). Aussi `bulk-delete` et `retention` |
| `pac package …` | Packages Package Deployer, pour déployer plusieurs solutions et des données |
| `pac pipeline list/deploy` | Déclencher les Pipelines Power Platform |
| `pac connection …` | Connexions Dataverse |

## 4. Mettre en place un poste

| Outil | Pourquoi |
|---|---|
| **PAC CLI** | Installation via le MSI, la commande `dotnet tool install --global Microsoft.PowerApps.CLI.Tool` ou l'extension VS Code Power Platform Tools. Mise à jour : `pac install latest` (les versions précédentes restent installées côte à côte, `pac use <version>` pour revenir en arrière) |
| **.NET SDK** | `dotnet build` des projets `.cdsproj`, plugins. Avec .NET 10, `dnx` permet aussi de lancer pac sans l'installer |
| **Node.js / npm** | PCF, Code apps, outillage JS |
| **Git** | Versionner les sources des solutions |
| Un IDE | VS Code (extensions Power Platform Tools, Power Fx) ou autre. Pour l'autocomplétion des `.pa.yaml`, associer le schéma officiel aux fichiers `*.pa.yaml` dans le serveur YAML de l'éditeur : il n'est pas dans le catalogue SchemaStore, donc pas détecté automatiquement |

Un **environnement de dev Dataverse** (sandbox ou developer, un par dev de préférence) est l'endroit idéal pour expérimenter.

## 5. Workflow type : une canvas app dans une solution

### 5.1 Mise en place (une seule fois)

```powershell
# Se connecter et choisir l'environnement de dev
pac auth create --name dev --environment https://<org>.crm<N>.dynamics.com/
pac auth select --name dev
pac env who
```

**Créer la solution.** Deux façons de faire :

- **A. Côté environnement (recommandé pour démarrer)** : dans le maker portal (`pac tool maker`), créer le publisher (avec son préfixe) et une solution unmanaged, puis :
  ```powershell
  pac solution clone --name MaSolution --outputDirectory .\solutions --packagetype Both
  ```
- **B. Côté local d'abord** :
  ```powershell
  pac solution init --publisher-name <Publisher> --publisher-prefix <prefix> --outputDirectory .\solutions\MaSolution
  dotnet build .\solutions\MaSolution        # produit bin\Debug\MaSolution.zip
  pac solution import --path .\solutions\MaSolution\bin\Debug\MaSolution.zip
  ```

### 5.2 Boucle de développement

1. **Construire l'app dans Power Apps Studio**, créée *depuis la solution* pour qu'elle en fasse partie. Studio reste le seul vrai éditeur visuel : il n'y a pas de designer dans les IDE.
2. **Rapatrier en local** :
   ```powershell
   pac solution sync --solution-folder .\solutions\MaSolution
   ```
   L'app arrive en binaire dans `src\CanvasApps\<nom>_DocumentUri.msapp` (vérifié). Pour obtenir du YAML lisible (un fichier `Src\<Écran>.pa.yaml` par écran, plus `App.pa.yaml`) :
   ```powershell
   pac canvas unpack --msapp <chemin>.msapp --sources .\apps\MonApp --layout SourceCode
   ```
3. **Versionner** dans le repo du projet : on versionne les sources décompressées, pas les zip.
4. *(Optionnel)* **Retoucher le YAML** (formules Power Fx, propriétés, écrans), le **valider** (§7), puis :
   ```powershell
   pac canvas pack --sources .\apps\MonApp --msapp <chemin>.msapp --layout SourceCode --overwrite
   ```
5. **Pousser vers l'environnement** :
   ```powershell
   dotnet build .\solutions\MaSolution          # ou: pac solution pack --zipfile out\MaSolution.zip --folder .\solutions\MaSolution\src
   pac solution import --path <zip> --publish-changes
   ```
6. **Rouvrir l'app en édition dans Studio** pour la valider, puis refaire un `sync` (exigence de pac après un pack depuis le YAML).

### 5.3 Qualité et déploiement vers les autres environnements

```powershell
pac solution check --path <zip> --geo Europe --outputDirectory .\out\checker
pac solution create-settings --solution-folder .\solutions\MaSolution --settings-file .\config\test.settings.json
pac solution version --buildversion <n>                             # à lancer dans le dossier du .cdsproj
dotnet build .\solutions\MaSolution -c Release                     # zip managed/unmanaged selon SolutionPackageType dans le .cdsproj
pac solution import --environment <url-test> --path <zip-managed> --settings-file .\config\test.settings.json
```

Toutes ces commandes peuvent tourner en CI (GitHub Actions `microsoft/powerplatform-actions`, ou les Power Platform Build Tools pour Azure DevOps), avec un **service principal** (`pac auth create --applicationId … --clientSecret … --tenant …`, ou fédération OIDC `--githubFederated`).

## 6. Ce que ça implique, et les limites à connaître

- **La canvas app n'est pas du code au sens propre.** Le YAML est lisible, diffable et relisible en PR, mais :
  - `pack` et `unpack` sont en **preview**. pac l'écrit d'ailleurs en tête de chaque fichier : le YAML sert à relire les changements faits dans Studio et à des retouches mineures. Des modifications lourdes à la main peuvent casser l'app ou être réécrites par Studio.
  - Il n'y a pas de merge sûr si deux personnes modifient la même app en parallèle. Mieux vaut « une app = un owner à la fois », ou découper avec des **component libraries**.
  - Pas d'exécution en local : pour tester, il faut importer puis lancer l'app dans l'environnement.
- **Dans une solution, le `.msapp` reste un binaire.** Pour obtenir un diff lisible, il faut ajouter l'étape `canvas unpack`, à scripter dans le workflow.
- **Environnements** : il faut un environnement de dev Dataverse par dev (ou partagé), puis des environnements test et prod. Côté dev on travaille en **unmanaged**, on déploie en **managed**.
- **Connexions** : utiliser des *connection references* et des *environment variables* dans la solution. Sinon, l'import dans un autre environnement casse. Le `deploymentSettings.json` les renseigne pour chaque environnement.
- **Licences** : les Code apps et la plupart des connecteurs utiles demandent des licences Premium côté utilisateurs. Les Code apps doivent aussi être activées sur l'environnement.
- **Git natif Power Platform** : Microsoft propose aussi une intégration Git directement dans les solutions (connexion à Azure DevOps). C'est une alternative ou un complément au couple `sync` + Git manuel. Périmètre et disponibilité à vérifier selon le tenant.

## 7. Pièges constatés

Tous vérifiés en 2.7.4, puis revérifiés en 2.12.2 : ils sont toujours d'actualité.

- **`pac canvas pack` n'analyse pas le YAML** : il emballe tel quel un YAML invalide et répond « Packing succeeded ». Les erreurs n'apparaissent qu'à l'ouverture dans Studio (`PA1001 … YamlInvalidSyntax`). Comme `pac canvas validate` est retiré, il faut valider soi-même la syntaxe YAML et le [schéma officiel pa.yaml](../schemas/pa.schema.yaml) avant de packer.
- **Le schéma officiel pa.yaml v3.0 contient une regex invalide** (parenthèse non ouverte). Un validateur JSON Schema strict refuse de le compiler : il faut retirer ou ignorer ce pattern. La v3.0 est toujours la dernière version publiée (dépôt `microsoft/PowerApps-Tooling`, `schemas/pa-yaml/`).
- **YAML et « `: ` »** : une valeur non quotée ne doit pas contenir deux-points + espace. `Text: ="A : B"` est donc invalide. Il faut reformuler, ou passer en bloc `Text: |-` avec la formule à la ligne suivante.
- **pac renvoie le code 0 même quand une commande échoue** (vérifié sur `solution export`, `solution import`, et même sur un argument inconnu). Il faut aussi surveiller les lignes `Error:` de la sortie, en CI comme en local.
- **`AppLeaseConflict`** : l'import d'une canvas échoue si l'app est ouverte en édition dans Studio (verrou d'édition). Fermer l'onglet Studio avant l'import.
- **Après un pack depuis le YAML**, pac demande de rouvrir l'app en édition dans Studio pour la valider, puis de refaire un pull.
- **L'extension VS Code Power Platform Tools** apporte surtout un panneau graphique (profils, environnements, solutions, Power Pages). Elle n'automatise pas le cycle pull → unpack → pack → import d'une canvas.

## 8. Pistes à explorer

- **Code apps** avec la CLI npm, pour comparer avec la canvas sur l'aspect « dev en IDE ».
- **Copilot Studio en local** (`pac copilot clone/pull/push`) : même modèle de versionnement que les solutions.
- **Skills IA de pac** (`pac tool init-skills`) comme doc de référence des commandes pour un assistant.
- **CI** GitHub ou Azure DevOps avec un service principal (ou `dnx` sans installation), et le Solution Checker comme garde-fou.
