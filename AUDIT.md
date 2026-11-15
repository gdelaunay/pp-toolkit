# Audit avant publication : pp-toolkit 0.9.1

Audit du 15/11/2026, commit `5add560`. Tous les axes sont traités.

## Résumé exécutif

1. Le projet est sain dans l'ensemble : 26 tests hors ligne passent, le paquet est petit (410 Ko) et propre, aucun secret n'est stocké, la structure est lisible.
2. **Trois points bloquent une publication responsable**, corrigibles en moins d'une journée au total : une injection de commande est possible depuis `pp.config.json` (S1), `pp init` écrase `.gitignore` (R1), et `pp pull` supprime probablement les données de test CSV des apps (R2).
3. Le compte pac personnel écrit dans `pp.config.json` (S2) empêche le travail à plusieurs sur un même dépôt : à corriger avant toute diffusion hors de ton usage solo.
4. Le toolkit écrit dans son propre dossier d'installation (moteur compilé, fiches de connecteurs) : fragile, et source de mélange entre clients (S3, B1).
5. Livrer le moteur précompilé (3 Mo) supprimerait le SDK .NET, l'accès NuGet et la compilation silencieuse au premier appel (B1). C'est la décision de livraison la plus rentable.
6. `pp push` et `pp data push --destructive` manquent de garde-fous sur l'environnement visé (R4, R5).
7. Les commandes qui parlent à `pac`, `az` et au système de fichiers (`init`, `pull`, `push`, `auth`) n'ont aucun test : c'est là que sont tous les bloquants.
8. Non vérifié : tout ce qui demande un environnement réel, les OS autres que Windows, et le détail du moteur C# (survolé).

## Méthode et limites

Lecture de `cli/`, `components/`, de l'infrastructure de `core/` et des parties qui écrivent ou suppriment ; survol du reste de `core/`, des validateurs et du moteur C# (`Program.cs` lu, le reste parcouru par recherche). `reference/` : poids et usage seulement.

| Commande | Résultat |
|---|---|
| `npm test` | 26 réussis, 0 échec, 1 ignoré (en ligne), 35 s |
| `npx eslint .` | Non exécutable : `@eslint/js` absent de `node_modules` (dépendances de dev non installées sur ce poste) |
| `npm audit` | 4 vulnérabilités modérées, dont 1 en production (`fast-uri`, via `ajv`) |
| `npm outdated` | `@microsoft/power-apps-cli` 1.3.0 → 1.4.1 |
| `npm pack --dry-run` | 273 fichiers, 410 Ko compressé, 2,05 Mo décompressé |
| `dotnet build` du moteur, copie propre dans un dossier temporaire | Réussi, 0 avertissement, 19 s (cache NuGet chaud), sortie de 3 Mo |
| `node cli/pp.mjs validate` sur le projet de test local | 0 erreur, 5 avertissements, 3 s pour 6 apps |
| `node cli/pp.mjs --version`, commande inconnue, option inconnue, hors projet | Messages clairs, codes de sortie corrects |

Rien n'a été lancé contre un environnement : pas de `pac` connecté, pas de jeton `az`, pas de test `--online`.

## Écarts avec le contexte donné

- **Moteur .NET** : compilé chez l'utilisateur, pas livré (`package.json:38-39` exclut `bin` et `obj`, `engine/fx/index.mjs:57-58` compile). Voir B1.
- **`desktop.ini`, `apps/`, `data/`, `solutions/` à la racine** : ignorés par Git et absents du paquet (vérifié dans la liste de `npm pack`). Sans effet sur la livraison.
- **Fichiers locaux** : ni l'installation ni le build ne dépendent de `_upstream/`, de `pp.config.json` ou des dossiers de test. Aucun code d'exécution n'importe `scripts/`, les fixtures ou les dossiers exclus du paquet.
- **`az` « requis »** : seulement pour les modules Dataverse ; `pp init` signale son absence sans bloquer (`core/auth.mjs:19`).
- **`pp init` vérifie les prérequis** (README) : il vérifie `pac` et `az`, pas le SDK .NET (`core/auth.mjs:17-20`).

---

## 1. Sécurité

Aucun secret stocké ni journalisé, pas d'extraction d'archive sur disque par le toolkit, analyse YAML et XML sans exécution. Trois points.

- **[Bloquant] S1. Injection de commande par l'URL d'environnement de `pp.config.json`**
  - Où : `core/auth.mjs:72-75` (`az`), appelé par `azToken` `core/auth.mjs:88-92`
  - Problème : sous Windows, `az` est lancé par `spawn(['az', ...args].join(' '), { shell: true })`, sans aucun échappement. L'argument `--resource` vaut `new URL(envUrl).origin`, et un `&` dans le nom d'hôte survit à l'analyse d'URL (vérifié : `https://x&echo.crm4.dynamics.com/` → origine identique).
  - Scénario concret : quelqu'un clone un projet dont `pp.config.json` contient `"dev": "https://x&calc&.crm4.dynamics.com/"` et lance `pp tables` ou `pp data` : `cmd.exe` exécute la commande intercalée. Un fichier de configuration JSON n'est pas censé pouvoir exécuter du code.
  - Correction suggérée : passer les arguments de `az` par la même fonction `quote` que `pac`, et refuser dans `loadProject` toute URL d'environnement dont l'hôte ne correspond pas à `[a-z0-9.-]+` (ou adresse locale).
  - Effort : S
  - Confiance : vérifié par lecture et par l'analyse d'URL ; l'injection elle-même n'a pas été exécutée

- **[Important] S2. Compte pac personnel écrit dans un fichier versionné**
  - Où : `cli/commands/init.mjs:114`, `core/auth.mjs:49-56`, `templates/project/gitignore` (n'ignore pas `pp.config.json`)
  - Problème : `pp.config.json` reçoit `pac: { user, tenant }` du développeur qui a fait l'init. Le fichier est versionné (il porte la solution et les environnements). Chaque commande en ligne exige ensuite un profil pac pour ce compte précis.
  - Scénario concret : un second développeur clone le projet et lance `pp pull` : « Aucun profil pac pour devA@client.com ». Il doit modifier le fichier, ce qui casse le premier. Par ailleurs l'adresse et l'identifiant de tenant du développeur partent dans le dépôt du client.
  - Correction suggérée : sortir `pac` dans un fichier local ignoré par Git (`pp.local.json`), ou ne garder que le tenant et accepter tout profil de ce tenant.
  - Effort : S
  - Confiance : vérifié par lecture

- **[Important] S3. Fiches de connecteurs écrites dans le dossier d'installation, partagées entre projets**
  - Où : `core/flows-connectors.mjs:9`, `:113-125`, `:128-137` ; appelé par `cli/commands/push.mjs:12` et `cli/commands/flows.mjs:24`
  - Problème : `ensureConnectors` et `pp flows connectors get|refresh` écrivent dans `reference/flows/` du toolkit installé, pas dans le projet. Les connecteurs custom ne sont pas exclus de `fetchConnector`.
  - Scénario concret : `pp push` chez le client A télécharge le swagger d'un connecteur custom et le range dans l'installation globale. Chez le client B, un connecteur de même nom est validé contre la fiche de A. `npm update -g` efface tout. Sur une installation non inscriptible, l'écriture échoue. Le chemin affiché (`file.slice(project.root.length + 1)`, ligne 121) est faux puisque le fichier n'est pas sous le projet.
  - Correction suggérée : cache par projet (dossier ignoré par Git) ou par utilisateur et par environnement ; `connectors.json` livré en lecture seule.
  - Effort : M
  - Confiance : vérifié par lecture

Mineurs de l'axe : voir la liste finale (m1, m2).

## 2. Correction et robustesse

- **[Bloquant] R1. `pp init` écrase `.gitignore` et `.zed/` sans prévenir**
  - Où : `cli/commands/init.mjs:116` (`copyFileSync` du `.gitignore`), `:83-92` (`writeZed`)
  - Problème : les exemples de specs ne sont copiés que s'ils sont absents, mais `.gitignore`, `.zed/tasks.json` et `.zed/settings.json` sont réécrits à chaque init.
  - Scénario concret : `pp init` dans un dépôt existant remplace son `.gitignore`. Les entrées propres au dépôt (secrets, `node_modules`, fichiers du client) ne sont plus ignorées et partent au commit suivant.
  - Correction suggérée : ne pas écraser un `.gitignore` existant (ajouter les lignes manquantes), et demander avant de réécrire `.zed/`.
  - Effort : S
  - Confiance : vérifié par lecture

- **[Bloquant] R2. `pp pull` ne remet pas les données de test CSV des apps**
  - Où : `components/canvas-app.mjs:41-52`
  - Problème : `pac canvas unpack --overwrite` vide `apps/<App>/` (commentaire ligne 41). Le toolkit sauvegarde puis remet `datasources.yaml`, `settings.yaml` et les fichiers de `tests/` qui finissent par `.yaml`. Or `docs/tests.md:89` et `core/canvas-test-data.mjs:33` acceptent aussi `tests/data/*.csv` et `*.yml`.
  - Scénario concret : un développeur écrit `apps/MonApp/tests/data/clients.csv`, lance `pp pull` avant de committer : le fichier a disparu.
  - Correction suggérée : sauvegarder tout le contenu de `tests/` (pas un filtre par extension), ou mieux, tout fichier que `pac` ne produit pas.
  - Effort : S
  - Confiance : probable (le filtre est vérifié ; le vidage du dossier par `pac` repose sur le commentaire du code, non rejoué)

- **[Important] R3. `pp pull` remplace les sources locales sans vérifier le travail non committé**
  - Où : `cli/commands/pull.mjs:4-7`, `core/solution.mjs:26-39`, `components/canvas-app.mjs:47`
  - Problème : le sync vide `solutions/<nom>/` et l'unpack vide chaque `apps/<App>/`, sans regarder l'état Git. De plus la copie de secours est supprimée au début du pull suivant (`core/solution.mjs:28`) : après un sync interrompu au clavier (le `finally` ne s'exécute pas), relancer `pp pull` détruit la seule copie saine.
  - Scénario concret : modification d'un écran en YAML, `pp pull` par habitude avant le `pp push` : la modification est perdue, sans message.
  - Correction suggérée : avant le pull, `git status --porcelain` sur `solutions/`, `apps/`, `libraries/` et confirmation s'il y a des changements ; si une copie de secours existe au démarrage, proposer de la restaurer au lieu de l'effacer.
  - Effort : S
  - Confiance : vérifié par lecture

- **[Important] R4. `pp push` importe et publie sans confirmation, quel que soit l'environnement**
  - Où : `cli/commands/push.mjs:14`
  - Problème : toutes les commandes d'écriture demandent une confirmation (`confirmApply`), sauf la plus lourde. `--env` accepte n'importe quelle clé de `pp.config.json`.
  - Scénario concret : `pp push --env prod` importe immédiatement la solution non managée et publie.
  - Correction suggérée : confirmation avec l'URL visée, levée par `--yes`, comme les autres commandes.
  - Effort : S
  - Confiance : vérifié par lecture

- **[Important] R5. `pp data push --destructive` vide n'importe quelle table**
  - Où : `core/data.mjs:535-547`, confirmation dans `cli/commands/data.mjs:46-48`
  - Problème : en mode destructif, tous les enregistrements de la table absents des fichiers sont supprimés. Aucune restriction aux tables de l'éditeur ni à l'environnement. La table entière est d'abord lue en mémoire.
  - Scénario concret : un fichier `data/contact.yaml` de trois lignes, poussé avec `--destructive --yes` (ou sur `--env prod`), supprime tous les autres contacts, cascades comprises.
  - Correction suggérée : refuser le mode destructif sur les tables hors préfixe de l'éditeur sauf option explicite, et ne pas laisser `--yes` couvrir les suppressions hors de `dev`.
  - Effort : S
  - Confiance : vérifié par lecture (comportement Dataverse des cascades non rejoué)

- **[Important] R6. `pp tables push` ne régénère pas les sources de données des apps, contrairement à ce que dit le code**
  - Où : `cli/commands/tables.mjs:13` (import inutilisé), `core/canvas-datasources.mjs:270-290` (`refreshApps`, jamais appelée), `cli/commands/apps.mjs:29`
  - Problème : le commentaire de `syncApp` affirme que « pp tables push le fait quand elles changent ». La fonction existe mais n'est branchée nulle part.
  - Scénario concret : ajout d'une colonne par `pp tables push`, puis formule qui l'utilise : `pa-formulas` valide contre l'ancien schéma et signale une colonne inconnue, jusqu'à un `pp apps sync --refresh` que rien ne suggère.
  - Correction suggérée : appeler `refreshApps` après la publication dans `pushTables`, ou supprimer la fonction et corriger commentaire et doc.
  - Effort : S
  - Confiance : vérifié par lecture et par recherche des appels

- **[Important] R7. Chemin de la CLI `pa` figé dans `node_modules` du toolkit**
  - Où : `core/pa.mjs:7`
  - Problème : le chemin `../node_modules/@microsoft/power-apps-cli/dist/Bin.js` suppose une dépendance imbriquée. C'est vrai en installation globale npm, faux dès que la dépendance est remontée (installation locale dans un projet, `pnpm`, `npx`).
  - Scénario concret : `npm i -D @gdelaunay/pp-toolkit` dans un projet, puis `pp connections link` : « CLI pa absente : réinstalle le toolkit ».
  - Correction suggérée : résoudre le paquet par `import.meta.resolve` ou `createRequire`.
  - Effort : S
  - Confiance : vérifié par lecture, non rejoué

Mineurs de l'axe : m3 à m7.

## 3. Architecture et conception

Le découpage est bon : commandes minces, logique dans `core/`, `plan()` pur et testable, validateurs et commandes découverts sans enregistrement, très peu de dépendances. Deux points.

- **[Important] A1. La boucle plan → confirmation → exécution est recopiée dans cinq commandes**
  - Où : `cli/commands/tables.mjs:57-81`, `views.mjs:37-51`, `mda.mjs:34-48`, `variables.mjs:36-46`, `connections.mjs:60-69` ; `const mark` défini dans 6 fichiers ; recherche de l'identifiant de la solution et de ses composants refaite dans `core/connections.mjs:38`, `model-apps.mjs:38`, `variables.mjs:52`, `views-forms.mjs:88`, avec deux échappements différents (`'${solution}'` brut ou `quote(solution)`)
  - Problème : toute règle transverse doit être appliquée en cinq ou six endroits, et les copies ont déjà divergé (durées, messages d'échec, conseils).
  - Scénario concret : le garde-fou d'environnement de R4 et R5 (« pas de `--yes` hors dev ») sera oublié dans au moins une commande.
  - Correction suggérée : une fonction `applyPlan(steps, options)` dans `cli/`, une fonction `solutionComponents(dv, solution, types)` dans `core/`.
  - Effort : M
  - Confiance : vérifié par lecture

- **[Important] A2. Le dépôt du toolkit sert aussi de projet de test**
  - Où : `.gitignore:1-14`, `ROADMAP.md:17`, `core/fs.mjs:14`
  - Problème : `apps/`, `solutions/`, `tables/`, `pp.config.json`… vivent à la racine du toolkit, ignorés par Git. Le code en porte la trace : `walk` saute tout dossier nommé `fixtures` ou `_upstream`, dans n'importe quel projet d'utilisateur. Combiné à S3, une commande lancée ici modifie des fichiers suivis du référentiel (`reference/flows/connectors.json`).
  - Scénario concret : `pp flows connectors refresh` pendant un essai, puis `npm publish` : la liste des connecteurs de ton environnement de test part dans le paquet. Côté utilisateur, un dossier `fixtures/` dans son projet n'est jamais validé, sans message.
  - Correction suggérée : déplacer le projet de test dans un sous-dossier unique ignoré (`sandbox/`, utilisé avec `--root`) ou un dépôt à part ; limiter les exclusions de `walk` propres au toolkit au cas où la racine est le toolkit.
  - Effort : S
  - Confiance : vérifié par lecture

Sans objet à ce stade : pas de sur-ingénierie relevée, pas d'abstraction superflue. `core/tables.mjs` (865 lignes) est long mais cohérent.

## 4. Performance

Axe sain. `pp validate` prend 3 s sur 6 apps, le moteur est lancé une seule fois pour toutes les apps, les YAML sont analysés une fois par passe (`core/yaml-schema.mjs:28-42`), les lectures Web API sont parallélisées avec une limite (`core/parallel.mjs`). Le seul coût perceptible est la compilation du moteur au premier appel (B1). Deux mineurs : m8, m9.

## 5. Build, distribution et release

Le contenu du paquet est propre : 273 fichiers, 410 Ko, pas de fixture, pas de binaire, pas de fichier local. `reference/controls` pèse 803 Ko sur 2,05 Mo, ce qui reste raisonnable.

- **[Important] B1. Le moteur est compilé chez l'utilisateur, en silence, dans le dossier d'installation**
  - Où : `engine/fx/index.mjs:10-11`, `:51-67` ; `package.json:38-39`
  - Problème : le premier `pp validate` ou `pp pack` sur une canvas app lance `dotnet build` sans rien afficher. Cela impose le SDK .NET 10 (pas seulement le runtime), un accès à nuget.org à ce moment, et un dossier d'installation inscriptible. Les dépendances NuGet transitives ne sont pas verrouillées (pas de `packages.lock.json`).
  - Scénario concret : poste derrière un proxy d'entreprise ou hors ligne : la restauration NuGet échoue et toutes les formules sont déclarées « non vérifiées », ce qui bloque `pack` et `push` (une erreur de validation bloque le pack). Sur Linux ou macOS avec un Node système, `engine/fx/bin/out` n'est pas inscriptible. Dans tous les cas, 20 s ou plus sans message à la première commande.
  - Correction suggérée : compiler dans un script `prepack` et publier `engine/fx/bin/out` (3 Mo, indépendant de l'OS). Le prérequis devient le runtime .NET 10, `Krafs.Publicizer` et NuGet ne concernent plus que toi. Garder la compilation à la volée comme repli pour le développement, avec un message.
  - Effort : M
  - Confiance : vérifié (lecture, build chronométré) ; les échecs proxy et droits d'écriture sont probables, non rejoués

- **[Important] B2. Rien n'empêche de publier un état cassé ou sale**
  - Où : `package.json:12-19` (pas de `prepublishOnly`), absence de CI
  - Problème : `npm publish` envoie ce qui est sur le disque, sans test ni lint. Le lint n'est d'ailleurs pas exécutable sur ton poste (dépendances de dev absentes), et l'import inutilisé de R6 montre qu'il ne sert pas de filet.
  - Scénario concret : publication avec un fichier de `reference/` modifié par un essai (A2), ou avec un test en échec.
  - Correction suggérée : `prepublishOnly` qui lance `npm test`, `npm run lint` et refuse un arbre Git sale. Une CI minimale (test + lint sur Windows et Linux) répondrait aussi à la question des autres OS.
  - Effort : S
  - Confiance : vérifié

- **[Important] B3. La cible de publication est figée sur le registry privé**
  - Où : `package.json:5-11` (`repository`, `publishConfig`), `cli/pp.mjs:122` et `core/pa.mjs:11` (nom du paquet dans les messages), `README.md:36-41`
  - Problème : scope `@gdelaunay`, URL Forgejo privée pour le dépôt et le registry. Une diffusion publique demande de changer le registry, de rendre le dépôt accessible et de décider du nom.
  - Scénario concret : un utilisateur externe ne peut ni installer le paquet ni ouvrir le lien du dépôt.
  - Correction suggérée : décider du nom et du registry avant la première diffusion (un renommage après coup casse les installations), puis mettre à jour ces quatre endroits.
  - Effort : S
  - Confiance : vérifié

Mineurs de l'axe : m10 à m12.

## 6. Dépendances et licences

Quatre dépendances d'exécution, à jour sauf une, toutes sous licence permissive sauf la CLI Microsoft. Côté NuGet, versions directes épinglées. `npm audit` : une vulnérabilité modérée en production (m2).

- **[Important] D1. `@microsoft/power-apps-cli` pèse 90 % de l'installation pour deux usages**
  - Où : `package.json:47`, `core/pa.mjs` (seul utilisateur), appelé par `pp connections link` et l'état des connexions dans `pp flows`
  - Problème : 55 Mo sur 61 Mo installés (avec `@azure/msal-node-runtime` et des binaires natifs), contre 2 Mo pour le toolkit. Sa licence est propriétaire Microsoft (« See license in LICENSE file »), contrairement au reste (MIT, ISC, BSD).
  - Scénario concret : installation lente ou bloquée (binaires natifs, proxy) pour un utilisateur qui ne lie jamais de connexion ; et une dépendance sous conditions Microsoft dans un paquet que tu veux ouvrir. Ce second point relève de ton audit juridique : je le signale seulement.
  - Correction suggérée : la passer en `optionalDependencies` ou l'attendre sur le PATH comme `pac` et `az`, avec le message d'installation déjà prévu dans `core/pa.mjs:11`.
  - Effort : S
  - Confiance : vérifié (tailles mesurées dans `node_modules`)

- **`Krafs.Publicizer` et les membres internes de Power Fx** : risque accepté et bien encadré. Les versions sont épinglées à 1.8.1 (`engine/fx/PpFx.csproj:16-20`), l'outil n'agit qu'à la compilation, et `engine/fx/smoke-test.mjs` sert de canari. Le coût réel est futur : chaque montée de version de Power Fx peut casser la compilation. Avec B1, ce risque ne peut plus toucher un utilisateur.
- **Champ `license` absent de `package.json`** et pas de fichier `LICENSE` : hors périmètre, rappelé parce que npm et les utilisateurs le lisent en premier.

## 7. Tests

Le lanceur maison est un choix défendable : un test = un programme Node, zéro dépendance, 35 s pour tout jouer. Les `plan()` des modules Dataverse, le zip, le CSV, les validateurs et le moteur sont couverts.

- **[Important] T1. Aucun test sur les chemins où se trouvent tous les bloquants**
  - Où : jamais importés par un test : `cli/commands/init.mjs`, `pull.mjs`, `push.mjs`, `components/canvas-app.mjs`, `core/solution.mjs`, `core/pac.mjs`, `core/auth.mjs`, `core/flows-connectors.mjs`, et les `*-pull.mjs` (`tables-pull`, `views-forms-pull`, `data-pull`) qui réécrivent les YAML de l'utilisateur
  - Problème : le code testé est celui qui calcule ; le code non testé est celui qui écrit sur le disque, lance des processus et supprime des dossiers. S1, R1, R2, R3 sont tous dans cette zone.
  - Scénario concret : la correction de R2 ne peut pas être vérifiée sans un environnement réel, et régressera sans bruit.
  - Correction suggérée : trois tests suffisent pour l'essentiel, avec un faux `pac` (script placé en tête du PATH) : `afterPull` conserve tout `tests/`, `pullSolution` restaure après un échec, `init` dans un dossier qui a déjà un `.gitignore`. Plus un test unitaire de `quote` et de la ligne de commande `az`.
  - Effort : M
  - Confiance : vérifié (recherche des imports dans tous les tests)

Mineurs de l'axe : m13, m14.

## 8. Documentation

Le README actuel est exact sur les commandes et leurs options (comparé à `cli/pp.mjs` et aux commandes). Les docs par module existent et sont livrées. Trois points.

- **[Important] Doc1. Rien ne prévient des opérations qui écrasent le travail local**
  - Où : `README.md:68` (`pull`), `:66` (`init`), `docs/data.md` (`data pull`)
  - Problème : la doc décrit `pull` comme une récupération. Elle ne dit pas qu'il remplace `solutions/` et `apps/` (R3), que `init` réécrit `.gitignore` (R1), ni que `pp data pull <table>` remplace les enregistrements du fichier sans confirmation (`core/data-pull.mjs:94-103`), alors que les autres pull demandent confirmation avant de retirer.
  - Scénario concret : c'est la première erreur qu'un nouvel utilisateur fera.
  - Correction suggérée : un paragraphe « Committer avant de tirer » dans le README, une fois R1 à R3 corrigés.
  - Effort : S
  - Confiance : vérifié

- **[Important] Doc2. Il manque le parcours d'un nouvel utilisateur et le dépannage**
  - Où : `README.md`
  - Problème : pas d'enchaînement type (init → pull → modifier → validate → push → ouvrir dans Studio → pull), pas de section sur les pannes prévisibles (moteur qui ne compile pas, proxy, profil pac d'un autre compte), pas de changelog, pas de section « contribuer » (`npm ci`, `npm test`). Le README mêle ce qui sert à l'utilisateur et au mainteneur (`_upstream/`, Zed, publication).
  - Scénario concret : un intégrateur qui découvre l'outil lit 130 lignes de référence sans savoir quoi taper après `pp init`.
  - Correction suggérée : une section « Démarrage » de dix lignes en tête, un `CHANGELOG.md`, et déplacer structure, sources externes et publication dans un `CONTRIBUTING.md`.
  - Effort : S
  - Confiance : vérifié

- **[Important] Doc3. Tout est en français : messages de la CLI, docs, commentaires**
  - Où : ensemble du projet
  - Problème : c'est cohérent, mais cela borne la « diffusion plus large » au public francophone. Les messages sont des chaînes en dur réparties dans tout le code.
  - Scénario concret : une issue ouverte par un utilisateur non francophone cite un message qu'il ne comprend pas.
  - Correction suggérée : décision à prendre avant publication, pas forcément à corriger. Au minimum, un README en anglais.
  - Effort : S (README) à L (messages)
  - Confiance : vérifié

Inexactitudes relevées : m15 à m17.

---

## Pour assumer le projet

Ce qu'il faut avoir en tête pour le défendre et le maintenir.

1. **Le YAML n'est pas la source de vérité partout.** Pour les tables, « une propriété absente du YAML vaut son défaut » : le YAML décrit l'état complet (`core/tables.mjs:661`). Pour les vues et formulaires, il ne fait que garantir la présence de ses éléments. Pour les canvas apps, une partie de la vérité est dans le `.msapr` binaire. Ces trois régimes cohabitent.
2. **`pac` vide les dossiers qu'il écrit.** Toute la mécanique de sauvegarde et de remise (`core/solution.mjs`, `components/canvas-app.mjs`) existe pour compenser. Tout nouveau fichier que le toolkit pose dans `apps/<App>/` doit être ajouté à cette liste, sinon il disparaît au pull suivant (c'est R2).
3. **Le toolkit modifie l'état global du poste.** Chaque commande en ligne peut changer le profil pac actif de la machine (`core/auth.mjs:49-56`), et `pp connections link` change puis rétablit le compte `pa`. Deux projets de clients différents dans deux terminaux se marchent dessus.
4. **Trois dépendances reposent sur du non documenté** : le fichier `authprofiles_v2.json` de pac (repli prévu sur `pac auth who`, `core/auth.mjs:22-34` : bien fait), la détection d'erreur de pac par les lignes `Error:` malgré un code 0 (`core/pac.mjs:32-37`), et le format interne des `.msapr`. Une mise à jour de `pac` peut casser l'un des trois sans prévenir.
5. **`core/zip.mjs` est une implémentation maison.** Elle réécrit l'archive entière en mémoire et cherche les entrées par fin de chemin (`find`, ligne 69). Pas de zip64. Elle est testée, mais c'est toi qui la maintiens.
6. **La chaîne Windows passe par `cmd.exe`.** `pac` et `az` sont des `.cmd`, donc lancés par le shell avec un échappement fait main (`core/pac.mjs:8`). C'est la zone de S1 ; tout nouvel argument venant de l'utilisateur ou d'un fichier doit passer par `quote`.
7. **Le moteur C# est la partie la moins relue de cet audit** et la plus dense (3 600 lignes, membres internes de Power Fx). Ce qu'il sait et ne sait pas évaluer est décrit dans `docs/powerfx.md` ; c'est le document à maîtriser avant de promettre quoi que ce soit sur la validation des formules.
8. **`--destructive` est une seule option pour sept commandes** aux conséquences très différentes : retirer une vue d'une app, ou supprimer des colonnes et leurs données.
9. **`pp data pull` met des enregistrements de l'environnement dans le dépôt.** C'est voulu, mais c'est le seul endroit où des données de client peuvent entrer dans Git par le toolkit.

## Plan d'action

**Lot 1 : bloquants, avant toute publication** (moins d'une journée)

1. S1 : échapper les arguments de `az`, valider l'URL d'environnement.
2. R1 : ne plus écraser `.gitignore` ni `.zed/`.
3. R2 et R3 : conserver tout `tests/`, vérifier l'état Git avant `pull`, ne pas effacer une copie de secours orpheline.
4. T1 : les trois tests avec un faux `pac`, écrits en même temps que ces corrections.

**Lot 2 : garde-fous d'écriture** (une journée)

5. A1 : factoriser la boucle plan → confirmation → exécution.
6. R4 et R5 dans cette boucle : confirmation de `pp push`, règles par environnement, mode destructif borné aux tables de l'éditeur.
7. R6 : brancher ou supprimer `refreshApps`.

**Lot 3 : livraison** (un à deux jours)

8. B1 : moteur précompilé dans le paquet, prérequis ramené au runtime .NET.
9. S3 : fiches de connecteurs hors du dossier d'installation.
10. B2 : `prepublishOnly`, CI minimale sur Windows et Linux.
11. D1 et R7 : CLI `pa` optionnelle et résolue proprement.
12. A2 : projet de test dans un sous-dossier.

**Lot 4 : décisions de diffusion** (les tiennes)

13. S2 : compte pac hors du fichier versionné, indispensable dès qu'un second développeur utilise l'outil.
14. B3 : nom, registry, dépôt public. Licence (audit juridique).
15. Doc1 à Doc3 : démarrage, dépannage, changelog, langue.

## Mineurs

- m1. `core/pac.mjs:8` : `quote` ne traite pas `%` (expansion de variables par `cmd.exe`, même entre guillemets).
- m2. `fast-uri` (via `ajv`) : vulnérabilité modérée, corrigée par `npm audit fix` ; non exploitable ici, les schémas sont les tiens.
- m3. `core/zip.mjs:140` : le `.msapr` est réécrit en place, et `pp apps sync` le réécrit à chaque étape (tables, réglages, tests) ; une interruption laisse une archive tronquée.
- m4. `cli/pp.mjs:93-96` : `pp apps new`, `pp libraries new` et `pp apps sync` sans table exigent un profil pac alors qu'ils travaillent hors ligne ; la liste des exceptions est tenue à la main.
- m5. `engine/fx/index.mjs:71` : pas de délai maximal sur l'appel du moteur ; un blocage du moteur bloque `pp validate`.
- m6. `engine/fx/index.mjs:57` : deux commandes `pp` lancées en même temps au premier appel compilent en parallèle dans le même dossier.
- m7. `cli/commands/flows.mjs:155` : caractère BOM littéral et invisible dans le source ; un éditeur ou un formateur peut le retirer sans que rien ne le signale.
- m8. `core/solution.mjs:29` : copie complète de la solution avant chaque sync ; coût proportionnel à la taille des `.msapp`.
- m9. `core/data.mjs:537` : le mode destructif lit toute la table en mémoire.
- m10. `package.json:44` : `engines` annonce Node ≥ 22, mais `zlib.crc32` (`core/zip.mjs:6`) demande 22.2.
- m11. `validators/*/test.mjs` (9 fichiers) sont publiés sans leurs fixtures : inutilisables dans le paquet.
- m12. `README.md:103` pointe vers `ROADMAP.md`, absent du paquet publié.
- m13. `scripts/run-tests.mjs:30-33` : un test est « en ligne » d'après sa première ligne de commentaire ; un oubli le fait jouer contre l'environnement par défaut.
- m14. `scripts/run-tests.mjs:46` : pas de délai maximal par test.
- m15. `README.md:30` : « `pp init` vérifie leur présence » est faux pour le SDK .NET.
- m16. `docs/flows.md:12` et `cli/pp.mjs:55-56` donnent des chemins `reference/flows/…` sans dire qu'ils sont dans l'installation du toolkit (lié à S3).
- m17. `cli/pp.mjs:85` et `:118-119` : commentaires qui racontent l'historique d'un correctif plutôt que l'état actuel.

