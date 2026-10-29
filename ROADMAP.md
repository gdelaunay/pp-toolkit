# Roadmap

## État actuel

- Cycle complet pull → validate → pack → push / check opérationnel.
- Composants : canvas apps uniquement ([docs/canvas.md](docs/canvas.md)).
  - Validation sans Studio, vérifiée contre son compilateur (`compile_canvas`) : `pa-yaml-schema` (schéma pa.yaml v3.0), `pa-controls` (catalogue `reference/controls/`), `pa-qa` (`QAChecks.md`), `pa-formulas` (typage Power Fx, moteur `engine/fx/`, [docs/powerfx.md](docs/powerfx.md)), `pa-datasources`, `pa-settings`, `pa-tests`.
  - `pp apps new` (app vide depuis le modèle, tablette ou téléphone), `pp apps add-table` / `sync` (tables Dataverse et réglages de l'app écrits dans le `.msapr`).
  - Synthèse des contrôles pour choisir les siens sans lire le catalogue : `reference/controls/index.md` (par famille, modernes d'abord) et une page par contrôle, générés par `scripts/controls-index.mjs`.
- Bibliothèques de composants : sources dans `libraries/<Lib>/`, `pp libraries new`, instances typées par `pa-formulas`, mise à jour hors ligne des apps qui les importent (`pp apps sync`, validateur `pa-libraries`) ([docs/canvas.md](docs/canvas.md#bibliothèques-de-composants)).
- Tests Test Studio : `apps/<App>/tests/*.yaml` écrits dans le `.msapr` (`pp apps sync`, `pp apps tests sync`) et extraits (`pp apps tests pull`), joués dans Studio ou via le play link, formules typées par `pa-formulas` ; format relevé sur une app Studio ([docs/tests.md](docs/tests.md)).
- Tables Dataverse : `pp tables` / `push` / `pull` depuis `tables/*.yaml` (suppressions et changements de type avec `--destructive`), validateur `tables-schema`, colonnes formule vérifiées avant l'envoi ([docs/tables.md](docs/tables.md)).
- Données Dataverse : `pp data` / `push` / `pull` / `query` depuis `data/*.yaml` et `data/*.csv` (format de l'import/export natif du maker), réinitialisation d'un jeu de test avec `--destructive`, validateur `data-schema` ([docs/data.md](docs/data.md)).
- Références de connexion : `pp connections` / `push` / `pull` depuis `connections.yaml`, validateur `connections-schema`, liaison interactive à des connexions existantes ou créées avec la CLI Power Apps (`pa`), sous un autre compte si besoin (`pp connections link`) ([docs/connections.md](docs/connections.md)).
- Connexions : profil pac et session az vérifiés, login proposé s'il manque ; compte pa affiché par `pp status`.
- Démarrage d'un projet : sous-module `.pp/` puis `pp init` interactif (profil, env, solution et éditeur existants ou nouveaux, `.zed/`, `.gitignore`, `tables/_exemple.yaml`, `data/_exemple.yaml`, `connections.yaml`).
- Le repo sert aussi de projet de test (`pp.config.json`, `solutions/`, `apps/`, `tables/` ignorés par Git).

## Power Automate

Les flows sont extraits en JSON par `pp pull` : il ne manque que des validateurs.

- **Création de flows** (`pp flows new <Nom>`) : depuis des modèles (`templates/flows/` : déclencheur manuel, planifié, sur une table Dataverse), JSON écrit dans `Workflows/` de la solution et déclaré dans `customizations.xml`, puis `pp push`. Références de connexion : `pp connections` ; reste à vérifier que celles utilisées par un flow existent dans `connections.yaml`, et à activer le flow après l'import.

## Pistes

- **Modèles** : comme `pp apps new --template` (`templates/apps/<nom>/`), des modèles au choix pour les autres composants réutilisables : composants, écrans, flows, tables… Le toolkit fournit le mécanisme, chaque dev y met ses propres modèles. Voir aussi `pac canvas create` (app générée depuis une table).
- **Référentiel enrichi** avec la doc Microsoft (`_upstream/canvas-apps/references/` : dépannage Layout, GridLayout, Power Fx, erreurs YamlSyntax), si un besoin se confirme.
- **Usages des contrôles** : une ligne d'usage par contrôle courant, à fusionner dans `reference/controls/index.md`. Plutôt du prompting que du technique, à voir.
- **Formulaires et vues** des tables : y placer les colonnes créées par `pp tables`.
- **`pp release`** : version, pack managed, import avec un fichier de settings par environnement (`pac solution create-settings`), liaisons des références de connexion lues dans l'environnement cible.
- **Rôles de sécurité** : rôles et privilèges par table, déclarés en YAML, sur le modèle de `pp tables`.
- **`pp doc`** : Markdown et diagramme ER (draw.io) générés depuis `tables/*.yaml` et les apps.
- **`pp diff`** : comparer la solution entre deux environnements, ou avec Git.
- **Variables d'environnement** : les déclarer et les vérifier, sur le modèle de `pp connections`. Prérequis de `pp release`.
- **Tables, logique** : règles métier.
- Lointain : composants PCF, apps model-driven (sitemap, formulaires, vues), plugins .NET, ressources web.
