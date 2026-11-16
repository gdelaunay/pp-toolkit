# Audit avant publication : pp-toolkit 0.9.1

Audit du 15/11/2026, commit `5add560`. Tous les axes sont traités.

**État au 16/11/2026** : les lots 1 à 3 du plan d'action sont faits ; leurs items sont retirés de ce document. Il ne reste que les points reportés, à traiter plus tard.

## Résumé

1. Le projet est sain : 30 tests hors ligne passent, lint sans erreur, aucune vulnérabilité npm en production, aucun secret stocké.
2. Les trois bloquants relevés (injection de commande depuis `pp.config.json`, `.gitignore` écrasé par `pp init`, données de test perdues au `pp pull`) sont corrigés et testés.
3. Le compte pac du projet est dans `pp.local.json`, ignoré par Git : le travail à plusieurs sur un même dépôt est possible.
4. `pp push` demande confirmation avec l'URL visée ; hors de `dev`, `--yes` est refusé pour `pp push` et pour toute suppression.
5. Le moteur Power Fx est livré compilé (`engine/fx/dist/`, 2,9 Mo) : il suffit du runtime .NET 10. Paquet : 1,4 Mo compressé, 4,9 Mo décompressé.
6. `npm publish` refuse un arbre Git sale, un lint ou un test en échec. Un workflow de CI (Linux et Windows) est écrit, pas encore essayé faute de runners.
7. Reste à faire : fiches de connecteurs hors du dossier d'installation (S3), documentation (Doc1 à Doc3), licence.
8. Non vérifié : tout ce qui demande un environnement réel, les OS autres que Windows, le détail du moteur C# (survolé).

## Méthode et limites

Lecture de `cli/`, `components/`, de l'infrastructure de `core/` et des parties qui écrivent ou suppriment ; survol du reste de `core/`, des validateurs et du moteur C# (`Program.cs` lu, le reste parcouru par recherche). `reference/` : poids et usage seulement. Rien n'a été lancé contre un environnement : pas de `pac` connecté, pas de jeton `az`, pas de test `--online`.

---

## Points reportés

- **[Important] S3. Fiches de connecteurs écrites dans le dossier d'installation, partagées entre projets**
  - Où : `core/flows-connectors.mjs:9`, `:113-125`, `:128-137` ; appelé par `cli/commands/push.mjs` et `cli/commands/flows.mjs`
  - Problème : `ensureConnectors` et `pp flows connectors get|refresh` écrivent dans `reference/flows/` du toolkit installé, pas dans le projet. Les connecteurs custom ne sont pas exclus de `fetchConnector`.
  - Scénario concret : `pp push` chez le client A télécharge le swagger d'un connecteur custom et le range dans l'installation globale. Chez le client B, un connecteur de même nom est validé contre la fiche de A. `npm update -g` efface tout. Sur une installation non inscriptible, l'écriture échoue. Le chemin affiché (`file.slice(project.root.length + 1)`) est faux puisque le fichier n'est pas sous le projet.
  - Correction suggérée : cache par projet (dossier ignoré par Git) ou par utilisateur et par environnement ; `connectors.json` livré en lecture seule.
  - Effort : M

- **[Important] Doc1. Rien ne prévient des opérations qui écrasent le travail local**
  - Où : `README.md` (`pull`, `init`), `docs/data.md` (`data pull`)
  - Problème : la doc décrit `pull` comme une récupération. Elle ne dit pas qu'il remplace `solutions/` et `apps/` (une confirmation le signale s'il y a du travail non committé), ni que `pp data pull <table>` remplace les enregistrements du fichier sans confirmation (`core/data-pull.mjs:94-103`), alors que les autres pull demandent confirmation avant de retirer.
  - Correction suggérée : un paragraphe « Committer avant de tirer » dans le README.
  - Effort : S

- **[Important] Doc2. Il manque le parcours d'un nouvel utilisateur et le dépannage**
  - Où : `README.md`
  - Problème : pas d'enchaînement type (init → pull → modifier → validate → push → ouvrir dans Studio → pull), pas de section sur les pannes prévisibles (runtime .NET absent, proxy, profil pac d'un autre compte), pas de changelog, pas de section « contribuer » (`npm ci`, `npm test`, `sandbox/`). Le README mêle ce qui sert à l'utilisateur et au mainteneur (`_upstream/`, Zed, publication).
  - Correction suggérée : une section « Démarrage » de dix lignes en tête, un `CHANGELOG.md`, et déplacer structure, sources externes et publication dans un `CONTRIBUTING.md`.
  - Effort : S

- **[Important] Doc3. Tout est en français : messages de la CLI, docs, commentaires**
  - Décision : internationalisation FR + EN.
  - Effort : S (README) à L (messages)

- **Licence** : champ `license` absent de `package.json`, pas de fichier `LICENSE`. Les binaires tiers redistribués dans `engine/fx/dist/` (Power Fx, YamlDotNet, Microsoft.Bcl.AsyncInterfaces, tous sous MIT) sont cités dans `THIRD-PARTY-NOTICES.md` ; à revoir si les versions NuGet du moteur changent.

- **Mineurs**
  - m12. `README.md` pointe vers `ROADMAP.md`, absent du paquet publié (avec la doc).
  - m15. `README.md`, Prérequis : « `pp init` vérifie leur présence » est faux pour le runtime .NET (avec la doc).
  - m16. `docs/flows.md:12` et `cli/pp.mjs` (aide de `pp flows connectors`) donnent des chemins `reference/flows/…` sans dire qu'ils sont dans l'installation du toolkit (avec S3).

## À essayer

- **CI** : `.forgejo/workflows/ci.yml` est écrit, pas lancé. Il faut des runners Forgejo Actions dont les libellés correspondent à `ubuntu-latest` et `windows-latest` (ou adapter `runs-on`). Les tests n'ont jamais tourné sous Linux.

---

## Pour assumer le projet

Ce qu'il faut avoir en tête pour le défendre et le maintenir.

1. **Le YAML n'est pas la source de vérité partout.** Pour les tables, « une propriété absente du YAML vaut son défaut » : le YAML décrit l'état complet. Pour les vues et formulaires, il ne fait que garantir la présence de ses éléments. Pour les canvas apps, une partie de la vérité est dans le `.msapr` binaire. Ces trois régimes cohabitent.
2. **`pac` vide les dossiers qu'il écrit.** Toute la mécanique de sauvegarde et de remise (`core/solution.mjs`, `components/canvas-app.mjs`) existe pour compenser. Tout nouveau fichier que le toolkit pose dans `apps/<App>/` doit être ajouté à cette liste, sinon il disparaît au pull suivant (`tests/` est gardé en entier).
3. **Le toolkit modifie l'état global du poste.** Chaque commande en ligne peut changer le profil pac actif de la machine (`core/auth.mjs`), et `pp connections link` change puis rétablit le compte `pa`. Deux projets de clients différents dans deux terminaux se marchent dessus.
4. **Trois dépendances reposent sur du non documenté** : le fichier `authprofiles_v2.json` de pac (repli prévu sur `pac auth who`), la détection d'erreur de pac par les lignes `Error:` malgré un code 0 (`core/pac.mjs`), et le format interne des `.msapr`. Une mise à jour de `pac` peut casser l'un des trois sans prévenir.
5. **`core/zip.mjs` est une implémentation maison.** Elle réécrit l'archive entière en mémoire et cherche les entrées par fin de chemin. Pas de zip64. Elle est testée, mais c'est toi qui la maintiens.
6. **La chaîne Windows passe par `cmd.exe`.** `pac` et `az` sont des `.cmd`, donc lancés par le shell avec un échappement fait main (`quote`, `core/shell.mjs`). Tout nouveau programme lancé par le shell doit passer par `spawnCli`.
7. **Le moteur C# est la partie la moins relue de cet audit** et la plus dense (3 600 lignes, membres internes de Power Fx via `Krafs.Publicizer`). Chaque montée de version de Power Fx peut casser la compilation ; `engine/fx/smoke-test.mjs` sert de canari, et le moteur livré compilé met l'utilisateur à l'abri. Ce qu'il sait et ne sait pas évaluer est décrit dans `docs/powerfx.md`.
8. **Le moteur livré est lié à ses sources par une empreinte** (`engine/fx/dist/sources.sha256`). Modifier un `.cs` sans recompiler déclenche une compilation au premier appel, qui demande le SDK ; `npm pack` et `npm publish` vérifient l'empreinte et recompilent si besoin avant d'emballer.
9. **`--destructive` est une seule option pour sept commandes** aux conséquences très différentes : retirer une vue d'une app, ou supprimer des colonnes et leurs données.
10. **`pp data pull` met des enregistrements de l'environnement dans le dépôt.** C'est voulu, mais c'est le seul endroit où des données de client peuvent entrer dans Git par le toolkit.
