# Audit avant publication : pp-toolkit 0.9.1

Audit du 15/11/2026, commit `5add560`. Tous les axes sont traités.

**État au 16/11/2026** : tous les arbitrages sont tranchés (lignes « Décision »). Les lots 1 (bloquants, `init` et `pull` : S1, S2, R1, R2, R3, T1, m1, m4) et 2 (garde-fous d'écriture : A1, R4, R5, R6, m3) sont faits et retirés de ce document. Le lot 3 du plan d'action est prêt à être développés en autonomie ; le reste est reporté. Les mineurs restants sont répartis dans le lot 3.

## Résumé exécutif

1. Le projet est sain dans l'ensemble : 26 tests hors ligne passent, le paquet est petit (410 Ko) et propre, aucun secret n'est stocké, la structure est lisible.
2. Les trois bloquants relevés (injection de commande depuis `pp.config.json`, `.gitignore` écrasé par `pp init`, données de test perdues au `pp pull`) sont corrigés et testés.
3. Le compte pac du projet est sorti de `pp.config.json` (`pp.local.json`, ignoré par Git) : le travail à plusieurs sur un même dépôt est possible.
4. Le toolkit écrit dans son propre dossier d'installation (moteur compilé, fiches de connecteurs) : fragile, et source de mélange entre clients (S3, B1).
5. Livrer le moteur précompilé (3 Mo) supprime le SDK .NET, l'accès NuGet et la compilation silencieuse au premier appel (B1) : retenu.
6. `pp push` demande confirmation avec l'URL visée ; hors de `dev`, `--yes` est refusé pour `pp push` et pour toute suppression. La boucle plan → confirmation → exécution est commune à toutes les commandes (`cli/apply.mjs`).
7. Les commandes qui parlent à `pac`, `az` et au système de fichiers sont testées avec un faux `pac` pour `init`, `pull` et la ligne de commande `az` ; `push` ne l'est pas encore.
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

Aucun secret stocké ni journalisé, pas d'extraction d'archive sur disque par le toolkit, analyse YAML et XML sans exécution. Un point restant.

- **[Important] S3. Fiches de connecteurs écrites dans le dossier d'installation, partagées entre projets**
  - Où : `core/flows-connectors.mjs:9`, `:113-125`, `:128-137` ; appelé par `cli/commands/push.mjs:12` et `cli/commands/flows.mjs:24`
  - Problème : `ensureConnectors` et `pp flows connectors get|refresh` écrivent dans `reference/flows/` du toolkit installé, pas dans le projet. Les connecteurs custom ne sont pas exclus de `fetchConnector`.
  - Scénario concret : `pp push` chez le client A télécharge le swagger d'un connecteur custom et le range dans l'installation globale. Chez le client B, un connecteur de même nom est validé contre la fiche de A. `npm update -g` efface tout. Sur une installation non inscriptible, l'écriture échoue. Le chemin affiché (`file.slice(project.root.length + 1)`, ligne 121) est faux puisque le fichier n'est pas sous le projet.
  - Correction suggérée : cache par projet (dossier ignoré par Git) ou par utilisateur et par environnement ; `connectors.json` livré en lecture seule.
  - Effort : M
  - Confiance : vérifié par lecture
  - Décision : reporté, à traiter plus tard.

Mineur de l'axe : voir la liste finale (m2).

## 2. Correction et robustesse

- **[Important] R7. Chemin de la CLI `pa` figé dans `node_modules` du toolkit**
  - Où : `core/pa.mjs:7`
  - Problème : le chemin `../node_modules/@microsoft/power-apps-cli/dist/Bin.js` suppose une dépendance imbriquée. C'est vrai en installation globale npm, faux dès que la dépendance est remontée (installation locale dans un projet, `pnpm`, `npx`).
  - Scénario concret : `npm i -D @gdelaunay/pp-toolkit` dans un projet, puis `pp connections link` : « CLI pa absente : réinstalle le toolkit ».
  - Correction suggérée : résoudre le paquet par `import.meta.resolve` ou `createRequire`.
  - Effort : S
  - Confiance : vérifié par lecture, non rejoué

Mineurs de l'axe : m5 à m7.

## 3. Architecture et conception

Le découpage est bon : commandes minces, logique dans `core/`, `plan()` pur et testable, validateurs et commandes découverts sans enregistrement, très peu de dépendances. Un point restant.

- **[Important] A2. Le dépôt du toolkit sert aussi de projet de test**
  - Où : `.gitignore:1-14`, `ROADMAP.md:17`, `core/fs.mjs:14`
  - Problème : `apps/`, `solutions/`, `tables/`, `pp.config.json`… vivent à la racine du toolkit, ignorés par Git. Le code en porte la trace : `walk` saute tout dossier nommé `fixtures` ou `_upstream`, dans n'importe quel projet d'utilisateur. Combiné à S3, une commande lancée ici modifie des fichiers suivis du référentiel (`reference/flows/connectors.json`).
  - Scénario concret : `pp flows connectors refresh` pendant un essai, puis `npm publish` : la liste des connecteurs de ton environnement de test part dans le paquet. Côté utilisateur, un dossier `fixtures/` dans son projet n'est jamais validé, sans message.
  - Correction suggérée : déplacer le projet de test dans un sous-dossier unique ignoré (`sandbox/`, utilisé avec `--root`) ou un dépôt à part ; limiter les exclusions de `walk` propres au toolkit au cas où la racine est le toolkit.
  - Effort : S
  - Confiance : vérifié par lecture
  - Décision : sous-dossier `sandbox/`, utilisé avec `--root`.

Sans objet à ce stade : pas de sur-ingénierie relevée, pas d'abstraction superflue. `core/tables.mjs` (865 lignes) est long mais cohérent.

## 4. Performance

Axe sain. `pp validate` prend 3 s sur 6 apps, le moteur est lancé une seule fois pour toutes les apps, les YAML sont analysés une fois par passe (`core/yaml-schema.mjs:28-42`), les lectures Web API sont parallélisées avec une limite (`core/parallel.mjs`). Le seul coût perceptible est la compilation du moteur au premier appel (B1).

## 5. Build, distribution et release

Le contenu du paquet est propre : 273 fichiers, 410 Ko, pas de fixture, pas de binaire, pas de fichier local. `reference/controls` pèse 803 Ko sur 2,05 Mo, ce qui reste raisonnable.

- **[Important] B1. Le moteur est compilé chez l'utilisateur, en silence, dans le dossier d'installation**
  - Où : `engine/fx/index.mjs:10-11`, `:51-67` ; `package.json:38-39`
  - Problème : le premier `pp validate` ou `pp pack` sur une canvas app lance `dotnet build` sans rien afficher. Cela impose le SDK .NET 10 (pas seulement le runtime), un accès à nuget.org à ce moment, et un dossier d'installation inscriptible. Les dépendances NuGet transitives ne sont pas verrouillées (pas de `packages.lock.json`).
  - Scénario concret : poste derrière un proxy d'entreprise ou hors ligne : la restauration NuGet échoue et toutes les formules sont déclarées « non vérifiées », ce qui bloque `pack` et `push` (une erreur de validation bloque le pack). Sur Linux ou macOS avec un Node système, `engine/fx/bin/out` n'est pas inscriptible. Dans tous les cas, 20 s ou plus sans message à la première commande.
  - Correction suggérée : compiler dans un script `prepack` et publier `engine/fx/bin/out` (3 Mo, indépendant de l'OS). Le prérequis devient le runtime .NET 10, `Krafs.Publicizer` et NuGet ne concernent plus que toi. Garder la compilation à la volée comme repli pour le développement, avec un message.
  - Effort : M
  - Confiance : vérifié (lecture, build chronométré) ; les échecs proxy et droits d'écriture sont probables, non rejoués
  - Décision : moteur précompilé livré dans le paquet.

- **[Important] B2. Rien n'empêche de publier un état cassé ou sale**
  - Où : `package.json:12-19` (pas de `prepublishOnly`), absence de CI
  - Problème : `npm publish` envoie ce qui est sur le disque, sans test ni lint. Le lint n'est d'ailleurs pas exécutable sur ton poste (dépendances de dev absentes) : il ne sert pas de filet.
  - Scénario concret : publication avec un fichier de `reference/` modifié par un essai (A2), ou avec un test en échec.
  - Correction suggérée : `prepublishOnly` qui lance `npm test`, `npm run lint` et refuse un arbre Git sale. Une CI minimale (test + lint sur Windows et Linux) répondrait aussi à la question des autres OS.
  - Effort : S
  - Confiance : vérifié
  - Décision : `prepublishOnly` et CI, les deux.

Mineurs de l'axe : m10 à m12.

## 6. Dépendances et licences

Quatre dépendances d'exécution, à jour sauf une, toutes sous licence permissive sauf la CLI Microsoft. Côté NuGet, versions directes épinglées. `npm audit` : une vulnérabilité modérée en production (m2).

- **`Krafs.Publicizer` et les membres internes de Power Fx** : risque accepté et bien encadré. Les versions sont épinglées à 1.8.1 (`engine/fx/PpFx.csproj:16-20`), l'outil n'agit qu'à la compilation, et `engine/fx/smoke-test.mjs` sert de canari. Le coût réel est futur : chaque montée de version de Power Fx peut casser la compilation. Avec B1, ce risque ne peut plus toucher un utilisateur.
- **Champ `license` absent de `package.json`** et pas de fichier `LICENSE` : hors périmètre, rappelé parce que npm et les utilisateurs le lisent en premier. Décision : reporté.

## 7. Tests

Le lanceur maison est un choix défendable : un test = un programme Node, zéro dépendance, 35 s pour tout jouer. Les `plan()` des modules Dataverse, le zip, le CSV, les validateurs et le moteur sont couverts, ainsi que `init`, `pull` et le lancement de `pac` et `az`, avec un faux `pac` (`scripts/fake-cli.mjs`).

Mineurs de l'axe : m13, m14.

## 8. Documentation

Le README actuel est exact sur les commandes et leurs options (comparé à `cli/pp.mjs` et aux commandes). Les docs par module existent et sont livrées. Trois points.

- **[Important] Doc1. Rien ne prévient des opérations qui écrasent le travail local**
  - Où : `README.md:68` (`pull`), `:66` (`init`), `docs/data.md` (`data pull`)
  - Problème : la doc décrit `pull` comme une récupération. Elle ne dit pas qu'il remplace `solutions/` et `apps/` (une confirmation le signale désormais s'il y a du travail non committé), ni que `pp data pull <table>` remplace les enregistrements du fichier sans confirmation (`core/data-pull.mjs:94-103`), alors que les autres pull demandent confirmation avant de retirer.
  - Scénario concret : c'est la première erreur qu'un nouvel utilisateur fera.
  - Correction suggérée : un paragraphe « Committer avant de tirer » dans le README.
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

Décision : toute la documentation (Doc1 à Doc3) est reportée. Doc3 : internationalisation FR + EN.

Inexactitudes relevées : m15 à m17.

---

## Pour assumer le projet

Ce qu'il faut avoir en tête pour le défendre et le maintenir.

1. **Le YAML n'est pas la source de vérité partout.** Pour les tables, « une propriété absente du YAML vaut son défaut » : le YAML décrit l'état complet (`core/tables.mjs:661`). Pour les vues et formulaires, il ne fait que garantir la présence de ses éléments. Pour les canvas apps, une partie de la vérité est dans le `.msapr` binaire. Ces trois régimes cohabitent.
2. **`pac` vide les dossiers qu'il écrit.** Toute la mécanique de sauvegarde et de remise (`core/solution.mjs`, `components/canvas-app.mjs`) existe pour compenser. Tout nouveau fichier que le toolkit pose dans `apps/<App>/` doit être ajouté à cette liste, sinon il disparaît au pull suivant (`tests/` est gardé en entier).
3. **Le toolkit modifie l'état global du poste.** Chaque commande en ligne peut changer le profil pac actif de la machine (`core/auth.mjs:49-56`), et `pp connections link` change puis rétablit le compte `pa`. Deux projets de clients différents dans deux terminaux se marchent dessus.
4. **Trois dépendances reposent sur du non documenté** : le fichier `authprofiles_v2.json` de pac (repli prévu sur `pac auth who`, `core/auth.mjs:22-34` : bien fait), la détection d'erreur de pac par les lignes `Error:` malgré un code 0 (`core/pac.mjs:32-37`), et le format interne des `.msapr`. Une mise à jour de `pac` peut casser l'un des trois sans prévenir.
5. **`core/zip.mjs` est une implémentation maison.** Elle réécrit l'archive entière en mémoire et cherche les entrées par fin de chemin (`find`, ligne 69). Pas de zip64. Elle est testée, mais c'est toi qui la maintiens.
6. **La chaîne Windows passe par `cmd.exe`.** `pac` et `az` sont des `.cmd`, donc lancés par le shell avec un échappement fait main (`quote`, `core/shell.mjs`). Tout nouveau programme lancé par le shell doit passer par `spawnCli`.
7. **Le moteur C# est la partie la moins relue de cet audit** et la plus dense (3 600 lignes, membres internes de Power Fx). Ce qu'il sait et ne sait pas évaluer est décrit dans `docs/powerfx.md` ; c'est le document à maîtriser avant de promettre quoi que ce soit sur la validation des formules.
8. **`--destructive` est une seule option pour sept commandes** aux conséquences très différentes : retirer une vue d'une app, ou supprimer des colonnes et leurs données.
9. **`pp data pull` met des enregistrements de l'environnement dans le dépôt.** C'est voulu, mais c'est le seul endroit où des données de client peuvent entrer dans Git par le toolkit.

## Plan d'action

**Méthode de travail** : Claude avance en autonomie, un item ou un lot cohérent à la fois, dans l'ordre ci-dessous, vite et sans effort gaspillé. À la fin de chaque lot : tests lancés, item retiré de ce document, puis arrêt pour faire valider la solution et confirmer le commit (message proposé). Les décisions déjà notées (« Décision ») ne se rediscutent pas.

**Lot 3 : livraison** (un à deux jours)

10. B1, m5 et m6 : moteur précompilé dans le paquet, prérequis ramené au runtime .NET, compilation à la volée en repli avec message et verrou ; délai maximal sur l'appel du moteur.
11. A2 : projet de test dans `sandbox/`, utilisé avec `--root`.
12. B2, m13 et m14 : `prepublishOnly` (test, lint, arbre Git propre) et workflow de CI minimale sur Windows et Linux (écrit seulement : runners et essai reportés) ; tests en ligne repérés par le suffixe `-online-test.mjs`, délai maximal par test.
13. R7 : CLI `pa` résolue par `import.meta.resolve` ou `createRequire`.
14. Mineurs restants : m2 (`npm audit fix`), m7 (BOM en `'\uFEFF'`), m10 (`engines` à 22.2), m11 (`validators/*/test.mjs` hors paquet), m17 (commentaires historiques).

**Reporté** (à traiter plus tard)

- S3 : fiches de connecteurs hors du dossier d'installation (et m16).
- Doc1 à Doc3 : toute la documentation, internationalisation FR + EN comprise (et m12, m15).
- Licence : champ `license` et fichier `LICENSE`.

## Mineurs

- m2. `fast-uri` (via `ajv`) : vulnérabilité modérée, corrigée par `npm audit fix` ; non exploitable ici, les schémas sont les tiens.
- m5. `engine/fx/index.mjs:71` : pas de délai maximal sur l'appel du moteur ; un blocage du moteur bloque `pp validate`.
- m6. `engine/fx/index.mjs:57` : deux commandes `pp` lancées en même temps au premier appel compilent en parallèle dans le même dossier.
- m7. `cli/commands/flows.mjs:155` : caractère BOM littéral et invisible dans le source ; un éditeur ou un formateur peut le retirer sans que rien ne le signale.
- m10. `package.json:44` : `engines` annonce Node ≥ 22, mais `zlib.crc32` (`core/zip.mjs:6`) demande 22.2.
- m11. `validators/*/test.mjs` (9 fichiers) sont publiés sans leurs fixtures : inutilisables dans le paquet.
- m12. `README.md:103` pointe vers `ROADMAP.md`, absent du paquet publié.
- m13. `scripts/run-tests.mjs:30-33` : un test est « en ligne » d'après sa première ligne de commentaire ; un oubli le fait jouer contre l'environnement par défaut. Décision : suffixe de fichier `*-online-test.mjs`.
- m14. `scripts/run-tests.mjs:46` : pas de délai maximal par test.
- m15. `README.md:30` : « `pp init` vérifie leur présence » est faux pour le SDK .NET.
- m16. `docs/flows.md:12` et `cli/pp.mjs:55-56` donnent des chemins `reference/flows/…` sans dire qu'ils sont dans l'installation du toolkit (lié à S3).
- m17. `cli/pp.mjs:85` et `:118-119` : commentaires qui racontent l'historique d'un correctif plutôt que l'état actuel.
