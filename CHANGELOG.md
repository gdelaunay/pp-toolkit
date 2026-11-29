# Changelog

[English](https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/src/branch/main/CHANGELOG.en.md)

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), versions selon [SemVer](https://semver.org/lang/fr/). Les versions antérieures à 0.9.0 sont reconstituées depuis l'historique Git : ni taguées ni publiées, chacune pointe vers son dernier commit.

## [Non publié]

## [0.11.1] - 2026-11-30

### Motorisation
- Pp.Canvas 0.1.4 : `app-screen.json` est livré en contentFiles, comme `controls.json` (copiés dans `engine/fx/dist/`). La copie `reference/controls/`, `scripts/sync-catalog.mjs`, `scripts/catalog-sync-test.mjs` et l'endpoint `dumpCatalog` du moteur sont supprimés : un bump se propage par `npm run build:engine`.
- `PP_LANG` est appliqué par la lib au premier message : l'hôte du moteur ne l'appelle plus. `UseTerminalLanguage()` reste disponible pour un hôte qui gère la langue par requête.
- Fixtures conformes au schéma (`ComponentLibraryUniqueName: pptst_libtest`, dossier `fixtures/libraries/pptst_libtest`) : `validators/pa-yaml-schema` ne verrouille plus les deux écarts.
- Réponses simulées invalides : toujours `InvalidDataException`, une ligne par entrée dans le message ; la liste typée voyage dans `e.Data["Errors"]` (`ConnectorData.ErrorsKey`) pour un rapport détaillé.

## [0.11.0] - 2026-11-29

### Motorisation
- Le moteur Power Fx du toolkit est remplacé par la bibliothèque [Pp.Canvas](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas) : lecture des apps (`AppLoader`), typage et liaison (`AppTypes`), exécution des tests (`TestRunner`). `engine/fx` ne garde que la politique de rapport (`AppChecker`, `FormulaColumnChecker`) et l'hôte JSON (~3,2k lignes de moteur supprimées).
- Catalogue et corpus : copies du toolkit supprimées, la lib les produit. `controls.json` vient du paquet épinglé (contentFiles copiés dans `engine/fx/dist/`, lus par les validateurs Node) ; le corpus de fixtures du paquet de contenu `Pp.Canvas.Fixtures` (cache par version) ; `reference/controls/` ne garde qu'`app-screen.json`, ressource embarquée sans voie fichier.
- Langue des messages de la lib : `PP_LANG` s'applique à l'hôte du moteur. Avant, `Pp.Canvas` suivait la culture du système (anglais sur Linux, français sur Windows) : mêmes apps, diagnostics différents selon le poste.

### Infrastructure
- Release automatisée : le tag `v*` déclenche le gate (étiquette == version, lint, tests), `npm publish` vers le registre Forgejo et la release du tag avec le `.tgz` ([release.yml](.forgejo/workflows/release.yml)).
- Garde-fous : `scripts/catalog-sync-test.mjs` (dans `npm test`) vérifie la copie `app-screen.json`, le contenu du paquet et le nombre de contrôles ; `scripts/sync-catalog.mjs` recopie après un bump. Cache de fixtures écrit atomiquement (deux tests lancés ensemble ne se marchent pas dessus).
- CI portable : la fixture dorée `reference/apptests/studio-sample.json` est figée en CRLF (`.gitattributes`) — le format relevé de Studio, que `pp apps sync` réécrit octet pour octet, était normalisé en LF au checkout et les deux tests d'or échouaient sur tout clone. `scripts/run-tests.mjs` journalise la sortie complète des tests en échec sous `CI`.

## [0.10.0] - 2026-11-18

### Sécurité
- Arguments de `pac` et `az` échappés, URL d'environnement validée (injection possible depuis `pp.config.json`).

### Modifié
- Compte pac du projet dans `pp.local.json` (ignoré par Git) et non plus dans `pp.config.json` : plusieurs développeurs peuvent travailler sur un même dépôt.
- `pp push` demande confirmation en affichant l'URL visée ; hors de `dev`, `--yes` est refusé pour `pp push` et pour toute suppression.
- Boucle plan, confirmation et exécution commune à toutes les commandes `plan`/`push` (`cli/apply.mjs`).
- Moteur Power Fx livré compilé (`engine/fx/dist/`) : le runtime .NET 10 suffit, le SDK n'est demandé que si les sources changent (recompilation avec verrou et délai maximal).
- `pp tables push` régénère les tables dans les apps qui les utilisent.
- Fiches des connecteurs courants livrées (Dataverse, Office 365 Outlook, Mail, SharePoint, Teams, Office 365 Users, OneDrive Entreprise, Approbations) ; les autres sont écrites dans `connectors/` du projet, à versionner, et non plus dans l'installation du toolkit ; `pp flows connectors refresh` y écrit la liste de l'environnement (`_list.json`), qui remplace celle livrée. Connecteurs custom refusés.
- CLI Power Apps (`pa`) résolue comme une dépendance npm.
- Node 22.2 minimum.
- Documentation des modules déplacée dans `docs/fr/`.

### Corrigé
- `pp init` n'écrase plus `.gitignore` ni `.zed/`.
- `pp pull` garde tout `apps/<App>/tests/` et demande confirmation avant d'écraser du travail non committé.
- Écriture atomique du `.msapr`.

### Ajouté
- `pp apps export <App>` : package hors solution de l'app (`manifest.json` + `.msapp`), à importer par « Importer une app canvas ».
- Anglais : messages de la CLI, des validateurs et du moteur Power Fx, fichiers créés par `pp init` et `pp apps new` (exemples en `_example.yaml`), README, changelog et documentation (`README.en.md`, `CHANGELOG.en.md`, `docs/en/`). Langue des messages choisie par `PP_LANG` (`fr` ou `en`), sinon celle du système.
- `THIRD-PARTY-NOTICES.md` : code et bibliothèques tiers redistribués, avertissement de non-affiliation à Microsoft.
- `npm publish` refuse un arbre Git sale, un lint ou un test en échec, et vérifie que le moteur livré correspond à ses sources.
- Workflow de CI Forgejo (Linux et Windows).
- Tests avec un faux `pac` ; tests en ligne repérés par suffixe de fichier, délai par test.
- README : sections Démarrage, Committer avant de tirer et Dépannage.

### Retiré
- Descriptions Microsoft du catalogue des contrôles, fichiers bruts (`reference/controls/raw`, `reference/apptests`) du paquet.

## [0.9.1] - 2026-11-11

### Modifié
- Paquet renommé `@gdelaunay/pp-toolkit` : le scope route le toolkit vers le registry Forgejo, les dépendances restent sur npmjs.

## [0.9.0] - 2026-11-11

Première version distribuée : paquet npm global sur le registry Forgejo.

### Ajouté
- Tests hors ligne de la logique du toolkit et des validateurs canvas légers, lanceur `npm test` (`--online` pour les tests en ligne).
- Lint (`.editorconfig`, eslint), `.mailmap`.
- Test de fumée du moteur Power Fx, canari des membres internes utilisés.
- Erreurs de saisie de la CLI guidées (option inconnue, chemin absent), dépendance npm manquante expliquée.

### Modifié
- Moteur Power Fx : `dotnet` choisi d'après le SDK requis, plusieurs apps par invocation.
- Performances : lectures de tables en parallèle, YAML parsé une fois par passe, archive zip lue une fois et écritures groupées.
- Fins de ligne figées à LF.

### Corrigé
- Parcours des dossiers tolérant aux liens cassés et aux dossiers interdits.

## [0.8.0] - 2026-11-07

### Ajouté
- Runtime de test : connecteurs simulés (`tests/connectors`), opérations typées d'après la WADL, réponses vérifiées par pa-formulas.
- Runtime de test : composants de bibliothèque exécutés.
- Données : adresse locale sans jeton (DataWorld).

### Modifié
- Runtime de test : `Patch` d'une ligne introuvable en ajout (upsert, comme Dataverse).

### Corrigé
- Données : lien de page suivante en http, lookup vers une table absente écarté avec avertissement.

## [0.7.0] - 2026-11-02

### Ajouté
- `pp apps tests run` : exécution locale des tests Test Studio sur l'interpréteur Power Fx, sans publier l'app.
- Runtime : galeries (y compris imbriquées), formulaires et leur validation, contrôles de saisie classiques et modernes, composants locaux, timers sur horloge virtuelle, données de test (`tests/data`), `User()`, `Param()`, `SaveData`/`LoadData`, `Errors`, `Revert`, `Defaults`, `Choices`, `DataSourceInfo`.
- Comportements relevés dans Power Apps et reproduits (contraintes de colonne, bords de cycle des timers, `Errors` sur les écritures en échec).

## [0.6.0] - 2026-10-31

### Ajouté
- Power Automate : validateur des flows (structure, `runAfter`, expressions WDL, références, connexions, flows enfants, opérations et paramètres de connecteur).
- `pp flows`, `pp flows new` (modèles manual, schedule, dataverse), `pp flows activate`, `pp push --activate`, état des flows dans `pp check`.
- `pp flows connectors refresh | get` ; fiches manquantes récupérées par `pp push` et `pp flows`.
- `pp validate --file` sur un flow.

### Corrigé
- `pp pull` : solution locale vidée quand `pac solution sync` plante (copie de sauvegarde restaurée, solution incomplète reclonée).

## [0.5.0] - 2026-10-30

### Ajouté
- Apps model-driven : `pp mda plan | push` depuis `mda/*.yaml` (sitemap généré, tables, vues, formulaires), `--destructive`.
- `pp views pull` et `pp forms pull`.

## [0.4.0] - 2026-10-29

### Ajouté
- Tests Test Studio : `apps/<App>/tests/*.yaml` écrits dans le `.msapr` (`pp apps tests sync`) et extraits (`pp apps tests pull`), validateur pa-tests, formules typées.
- Données : `pp data plan | push | pull | query` depuis `data/*.yaml` et `data/*.csv`.
- Bibliothèques de composants : `pp libraries new`, instances typées, mise à jour hors ligne des apps, validateur pa-libraries.
- `pp apps new --template`.
- Références de connexion : `pp connections plan | push | pull | link`.
- Variables d'environnement : `pp variables plan | push | pull`.
- Vues et formulaires : `pp views` et `pp forms` (plan, push) sans écraser le maker.
- `pp tables erd` (diagramme Mermaid).
- `--destructive` pour les tables et les données.
- Synthèse du catalogue des contrôles (`reference/controls/index.md`).

### Modifié
- `pp tables apply` renommé `pp tables push`.

## [0.3.0] - 2026-10-28

### Ajouté
- Catalogue des contrôles canvas (`reference/controls`).
- Validateurs canvas : pa-controls, pa-qa, pa-datasources, pa-settings, pa-formulas (typage Power Fx par le moteur `engine/fx`, comparé à `compile_canvas`).
- `pp apps add-table` et `pp apps sync` : sources de données depuis `datasources.yaml`, réglages depuis `settings.yaml`.
- `pp apps new` : app vide depuis un modèle (tablette ou téléphone).
- Colonnes formule : formule écrite depuis le YAML, vérifiée avant l'envoi.
- `pp init` : éditeur choisi ou créé.

## [0.2.0] - 2026-10-27

### Ajouté
- `pp init` : préparation interactive d'un projet (profil, environnement, solution, fichiers).
- Connexions pac et az vérifiées, login proposé ; profil pac du projet resélectionné automatiquement.
- Client Web API Dataverse authentifié par az.
- Tables Dataverse : `pp tables plan | apply | pull` depuis `tables/*.yaml` (colonnes, choix, lookups, relations N:N, clés, numérotation automatique, colonnes fichier, image et formule, libellés multilingues), schéma et validateur.

### Modifié
- Projet renommé pp-toolkit.

## [0.1.0] - 2026-10-01

### Ajouté
- CLI `pp` en Node (`cli`, `core`, `components`, `validators`, `reference`) : `pull`, `push`, `pack`, `status`, `check`, `validate`, `maker`.
- Validateur `pa.yaml`, tâches Zed.

[Non publié]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/compare/v0.11.1...main
[0.11.1]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/compare/v0.11.0...v0.11.1
[0.11.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/compare/v0.10.0...v0.11.0
[0.10.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/compare/v0.9.1...v0.10.0
[0.9.1]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/compare/v0.9.0...v0.9.1
[0.9.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/compare/8687610...v0.9.0
[0.8.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/src/commit/8687610
[0.7.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/src/commit/8534f58
[0.6.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/src/commit/5a3301a
[0.5.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/src/commit/2b278d2
[0.4.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/src/commit/8b3cb8a
[0.3.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/src/commit/a3894ce
[0.2.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/src/commit/db9ad5e
[0.1.0]: https://forgejo.gdelaunay.fr/gdelaunay/pp-toolkit/src/commit/7a70b1a
