# Roadmap

## État actuel

- Cycle complet pull → validate → pack → push / check opérationnel.
- Composants : canvas apps uniquement ([docs/canvas.md](docs/canvas.md)).
  - Validation sans Studio, vérifiée contre son compilateur (`compile_canvas`) : `pa-yaml-schema` (schéma pa.yaml v3.0), `pa-controls` (catalogue `reference/controls/`), `pa-qa` (`QAChecks.md`), `pa-formulas` (typage Power Fx, moteur `engine/fx/`, [docs/powerfx.md](docs/powerfx.md)), `pa-datasources`, `pa-settings`, `pa-tests`.
  - `pp apps new` (app vide depuis le modèle, tablette ou téléphone), `pp apps add-table` / `sync` (tables Dataverse et réglages de l'app écrits dans le `.msapr`).
  - Synthèse des contrôles pour choisir les siens sans lire le catalogue : `reference/controls/index.md` (par famille, modernes d'abord) et une page par contrôle, générés par `scripts/controls-index.mjs`.
- Tests Test Studio : `apps/<App>/tests/*.yaml` écrits dans le `.msapr` (`pp apps sync`, `pp apps tests sync`) et extraits (`pp apps tests pull`), joués dans Studio ou via le play link ; format relevé sur une app Studio ([docs/tests.md](docs/tests.md)).
- Tables Dataverse : `pp tables` / `apply` / `pull` depuis `tables/*.yaml`, validateur `tables-schema` ([docs/tables.md](docs/tables.md)).
- Connexions : profil pac et session az vérifiés, login proposé s'il manque.
- Démarrage d'un projet : sous-module `.pp/` puis `pp init` interactif (profil, env, solution et éditeur existants ou nouveaux, `.zed/`, `.gitignore`, `tables/_exemple.yaml`).
- Le repo sert aussi de projet de test (`pp.config.json`, `solutions/`, `apps/`, `tables/` ignorés par Git).

## Prochaines étapes

1. **Actions liées aux tables** dans les canvas apps (`WadlMetadata`, `CdsActionInfo` : WADL de Contacts), générées par `pp apps sync`.
2. **Bibliothèques de composants** : composant de solution à part entière, partagé entre apps. Pull (unpack, sources), validation, références dans les apps qui l'importent et mise à jour, typage des instances. À terme, utilisables comme modèles.
3. **Validateur des colonnes formule** : typage Power Fx local des `Formula` de `tables/*.yaml`, avant l'apply (aujourd'hui seul Dataverse les valide). Moteur `engine/fx/` avec un profil « colonne formule » : sous-ensemble de fonctions permis, restrictions d'arguments (pas de `Text()` sur une date ni un choix…), colonnes de la table et des lookups typées d'après le YAML et l'environnement, type du résultat comparé à `AttributeType`. Règles à relever contre Dataverse (PUT de `FormulaDefinition`, messages d'erreur).
4. **Module de tests, à compléter** ([docs/tests.md](docs/tests.md)) : aller-retour vérifié dans Studio (import, Test Studio, jeu, play link). Ensuite : typage Power Fx des formules d'étapes (profil « test » de `engine/fx/` : `Assert`, `SetProperty`, `Trace`, `TestCaseInfo`…, contrôles vérifiés contre les `.pa.yaml`) ; exécution en local via le play link et Playwright (résultats collectés par `OnTestCaseComplete`), avec captures pour vérifier le rendu.

Moteur Power Fx, à compléter :
- **Mode compatibilité** : `CountRows({a:1})` (record pour une table) non signalé.

## Power Automate

Les flows sont extraits en JSON par `pp pull` : il ne manque que des validateurs.

- **Création de flows** (`pp flows new <Nom>`) : depuis des modèles (`templates/flows/` : déclencheur manuel, planifié, sur une table Dataverse), JSON écrit dans `Workflows/` de la solution et déclaré dans `customizations.xml`, puis `pp push`. Difficulté : les références de connexion, sans lesquelles le flow importé ne s'active pas.

## Pistes

- **Modèles** : plusieurs modèles au choix à la création, pour tous les types de composants réutilisables : canvas apps (`pp apps new --template`), composants, écrans, flows, tables… Le toolkit fournit le mécanisme, chaque dev y met ses propres modèles (une bibliothèque de composants peut en être un). Voir aussi `pac canvas create` (app générée depuis une table).
- **Référentiel enrichi** avec la doc Microsoft (`_upstream/canvas-apps/references/` : dépannage Layout, GridLayout, Power Fx, erreurs YamlSyntax), si un besoin se confirme.
- **Usages des contrôles** : une ligne d'usage par contrôle courant, à fusionner dans `reference/controls/index.md`. Plutôt du prompting que du technique, à voir.
- **Formulaires et vues** des tables : y placer les colonnes créées par `pp tables`.
- **`pp release`** : version, pack managed, import avec un fichier de settings par environnement (`pac solution create-settings`).
- **Rôles de sécurité** : rôles et privilèges par table, déclarés en YAML, sur le modèle de `pp tables`.
- **Données** : `pp data push` (upsert depuis CSV/YAML sur les clés alternatives) et `pp data pull` (ou requêtes), pour déboguer et inspecter l'existant avant de générer des données de test. Technique à choisir : Web API Dataverse, `pac power-fx`…
- **`pp doc`** : Markdown et diagramme ER (Mermaid) générés depuis `tables/*.yaml` et les apps.
- **`pp diff`** : comparer la solution entre deux environnements, ou avec Git.
- **Variables d'environnement et références de connexion** : les déclarer et les vérifier. Prérequis de `pp release` et des connecteurs dans les canvas apps.
- **Tables, modifications destructives** : mode explicite (`--destructive`, avec confirmation) pour supprimer une colonne, changer un type…
- **Tables, logique** : règles métier.
- **Contexte pour l'IA** : résumé du projet généré automatiquement (tables, apps, écrans, variables), lu par l'IA avant de coder. Rejoint `pp doc`.
- Lointain : composants PCF, apps model-driven (sitemap, formulaires, vues), plugins .NET, ressources web.
