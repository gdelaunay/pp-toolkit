# Roadmap

## État actuel

- Cycle complet pull → validate → pack → push / check opérationnel.
- Composants : canvas apps uniquement.
- Validateurs : `pa-yaml-schema` (syntaxe YAML + schéma officiel v3.0), `pa-controls` (contrôles, variantes, propriétés, enums, imbrication, d'après `reference/controls/`), `pa-qa` (pièges de mise en page et d'accessibilité de `QAChecks.md`), `pa-datasources` (tables des apps décrites dans `tables/`), `pa-formulas` (typage Power Fx des formules, moteur `engine/fx/`), `tables-schema` (specs de tables).
- Tables Dataverse : `pp tables` / `pp tables apply` crée tables, colonnes (dont fichier, image, formule, numérotation automatique), choix locaux et globaux, lookups, relations N:N et clés depuis `tables/*.yaml`, applique les modifications non destructives (libellés, longueurs, bornes, niveau requis, options ajoutées ou renommées), et `pp tables pull` récupère dans le YAML les modifications faites dans le maker. Libellés multilingues. Web API + jeton `az`. Doc : `docs/tables.md`.
- Connexions : profil pac et session az vérifiés, login proposé s'il manque.
- Démarrage d'un projet : sous-module `.pp/` puis `pp init` interactif (profil, env, solution, `.zed/`, `.gitignore`, `tables/_exemple.yaml`).
- Le repo sert aussi de projet de test (`pp.config.json`, `solutions/`, `apps/` ignorés par Git).

## Prochaines étapes

- **Moteur de validation canvas** : points 1 à 4 faits (voir ci-dessous). Reste : actions des tables (point 4).
- **Validateur des colonnes formule**, puis **module de tests** (Test Engine) : voir « Étapes suivantes ».

## Moteur de validation canvas

Objectif : un vrai workspace local pour les canvas apps, avec une validation équivalente à la compilation de Studio, sans session Studio ouverte.

Aujourd'hui, `pp validate` couvre :
- la syntaxe YAML et le schéma officiel v3.0 (`pa-yaml-schema`) ;
- le contenu, d'après le catalogue des contrôles (`pa-controls`) : contrôle connu, `Variant` et `Layout`, propriété inconnue ou en lecture seule, valeur d'enum littérale, imbrication, pour l'App, les écrans et les contrôles. Vérifié contre `compile_canvas` : mêmes erreurs. En plus, en avertissement : propriété de conteneur (AutoLayout, grille) ou d'une autre variante, acceptée par Studio mais sans effet ;
- la structure, via `pac canvas pack`, qui ne fait que réassembler le `.msapp` : il ne vérifie ni les noms de propriétés ni les formules.

Le vrai compilateur (`compile_canvas`, serveur MCP `canvas-authoring`) exige une session Studio ouverte : écarté comme moteur, utilisé seulement pour extraire le catalogue des contrôles.

Ce qu'il manque, dans l'ordre :
1. **Propriétés par contrôle** : fait, `reference/controls/` (113 contrôles extraits une fois par le MCP `describe_control` : types, défauts, enums, variantes, imbrication). Validateur `pa-controls` fait. Socle des deux suivants.
   - **Variantes de galerie** : le MCP n'en liste que 3 (filtrées « pour les agents »). Plus tard : une app avec tous les types de galerie, fournie par Goulwen, d'où extraire et vérifier les variantes.
   - **Écran et App** : `reference/controls/app-screen.json`, noms vérifiés par `compile_canvas`, types et descriptions de la doc officielle. Plus tard : composants (non vérifiés aujourd'hui), formules nommées et fonctions définies par l'utilisateur.
   - Le validateur couvre les `QACHK` d'enum et de `Variant` du point 2.
2. **Validateur QA** : fait, `pa-qa` (avertissements). Checks de `QAChecks.md` décidables sur le YAML : taille minimale des conteneurs, piège du défilement, hauteur par défaut, conflit FillPortions / taille, galerie positionnée en absolu, largeur fixe, `ItemDisplayText` constant, `AccessibleLabel`, racine sans défilement, contraste (fond sans couleur de texte, texte clair sur surface claire), carte et badge sans contenu, grille incomplète, ancêtre en lecture seule, galerie à 0 ligne. Déjà couverts : `=` manquant (schéma), clé dupliquée (YAML), enum et `Variant` (`pa-controls`). Laissés à l'IA (jugement ou style) : 1, 7, 8, 10, 12, 19, 24, 26 à 28, et 32 à 44.
3. **Typage Power Fx** : fait en première version, validateur `pa-formulas`. Moteur `engine/fx/` (.NET, `Microsoft.PowerFx.Core` + couche « Studio » reconstruite : contrôles typés, `Self`/`Parent`/`ThisItem`, variables globales, de contexte et collections inférées, formules nommées, tables Dataverse de `DataSources.json` par noms d'affichage, choix, fonctions canvas). Compilé à la demande par `engine/fx/index.mjs`. Ce qui n'est pas modélisé (connecteurs, composants, champs non typés) est ignoré plutôt que signalé. Test : `node validators/pa-formulas/test.mjs`. Doc : `docs/powerfx.md`.
   - Comparé à `compile_canvas` (TestComposants, avec Dataverse) : mêmes erreurs, écarts assumés listés dans la doc.
   - Ajoutés et comparés à `compile_canvas` (mêmes erreurs) : corps des fonctions utilisateur, types utilisateur, arguments des fonctions canvas (contrôle, record, table ou valeur simple), `RemoveIf`/`UpdateIf` évalués par ligne, `Patch(T, ThisItem, …)`, lookups et relations sur 4 niveaux.
   - `Reset` d'un contrôle non réinitialisable : fait, vérifié par `compile_canvas` sur les 113 contrôles du catalogue (43 réinitialisables ; le catalogue donne à tort une propriété `Reset` à `Classic/Icon`).
   - Composants locaux : propriétés Input/Output typées, définition vérifiée comme un écran. Comparé à `compile_canvas` (composant créé dans Studio, plus d'erreur 500) : mêmes erreurs pour les noms inconnus (définition et instance) et, via `pa-controls`, les propriétés d'instance (inconnue, sortie en écriture, `OnSelect` refusé ; X, Y, Width, Height, Visible, Fill acceptés).
   - Fonctions de sortie (`OutputFunction`) typées : arité, arguments, retour, corps avec ses paramètres. Comparé à `compile_canvas` : mêmes erreurs. Restent non modélisés : `InputFunction`, actions, événements à paramètres.
   - `pa.schema.yaml` corrigé : `InputFunction` et `OutputFunction` prennent `DataType` et non `ReturnType`, comme l'exige Studio (schéma Microsoft en retard, voir `docs/canvas.md`).
4. **Sources de données hors Studio** : fait, `pp apps add-table` / `pp apps sync` d'après `apps/<App>/datasources.yaml`, entrées écrites dans le `.msapr` comme Studio (test d'or : `node scripts/canvas-datasources-test.mjs`). Vérifié sur dev-gd : table vue et typée par Studio, formule qui l'utilise compilée. Doc : `docs/canvas.md`.
   - Studio ne réécrit pas les entrées à l'enregistrement (pull + diff : seul l'ordre des clés des vues change). `pp pull` garde `datasources.yaml`.
   - **À faire** : actions liées aux tables (WADL de Contacts).

Étapes suivantes :
- **Validation croisée** : tables faites, `pa-datasources` (table Dataverse personnalisée d'une app absente de `tables/*.yaml`, lue dans `apps/<App>/app.msapr`). Les colonnes des formules relèvent du typage Power Fx : `DataSources.json` embarque les métadonnées des tables, utilisables pour lui fournir les types.
- **Validateur des colonnes formule** : typage Power Fx local des `Formula` de `tables/*.yaml`, avant l'apply (aujourd'hui seul Dataverse les valide, à l'apply). Moteur `engine/fx/` avec un profil « colonne formule » : sous-ensemble de fonctions permis, restrictions d'arguments (pas de `Text()` sur une date ni un choix…), colonnes de la table et des lookups (navigation) typées d'après le YAML et l'environnement, type du résultat comparé à `AttributeType`. Règles à relever contre Dataverse (PUT de `FormulaDefinition`, messages d'erreur). Doc de départ : `docs/tables.md`, Colonnes formule.
- **`pac power-fx run` comme référence du moteur** : il évalue du Power Fx connecté à Dataverse (tables par noms d'affichage), sans contexte canvas. Utile pour comparer `engine/fx/` sur les fonctions pures (erreurs, types, résultats). Pas de wrapper `pp fx` prévu : preview, environ 10 s de connexion, séparateurs selon la langue (`;` et `;;` en français), sortie UTF-16.
- **Module de tests** : créer et lancer des tests d'interface avec Power Apps Test Engine (`pac test run`). Scénarios en YAML (étapes en Power Fx : `Select`, `Assert`…), exécutés dans un navigateur sur l'app publiée dans l'environnement. Captures d'écran (`Screenshot`, vidéo, ou Playwright via les fonctions `Preview`) pour vérifier le rendu, par l'IA ou un humain.

## Réglages des canvas apps

Presque tous dans `Properties.json` du `.msapr` : `AppPreviewFlagsMap` (~85 indicateurs, les « Mises à jour » de Studio), affichage (`DocumentLayoutScaleToFit`, `MaintainAspectRatio`, `LockOrientation`, `ShowStatusBar`), limite de délégation (`DefaultConnectedDataSourceMaxGetRowsCount`). Le reste dans `meta.xml` (`Tags`) et `PublishInfo.json`.

1. **Référence** `reference/app-settings` : libellé Studio, catégorie, défaut, effet de chaque réglage. Relevé par allers-retours Studio (changer un réglage, `pp pull`, diff).
2. **`apps/<App>/settings.yaml`** (modèle de `datasources.yaml`) : réglages en noms lisibles, appliqués au `.msapr` par `pp apps sync`. Validation possible (ex. `ScaleToFit` activé avec des conteneurs responsive).
3. **Réglages du modèle** `templates/apps/canvas/` (un `settings.yaml` par défaut, appliqué par `pp apps new`). Pistes : `ScaleToFit` à `false` (responsive), délégation à 2000 ; contrôles modernes et `powerfxv1` à trancher.

## Power Automate

Les flows sont extraits en JSON par `pp pull` : il ne manque que des validateurs.

- **Création de flows** (`pp flows new <Nom>`) : depuis des modèles (`templates/flows/` : déclencheur manuel, planifié, sur une table Dataverse), JSON écrit dans `Workflows/` de la solution et déclaré dans `customizations.xml`, puis `pp push`. Difficulté : les références de connexion, sans lesquelles le flow importé ne s'active pas (rejoint la piste des références de connexion).

## En suspens

- **Tables, non testé** : propositions de login à la volée (`az logout` puis `pp tables`).
- **Éditeurs (publishers)** : `pp init` demande nom et préfixe en texte libre. À gérer : lister ceux de l'environnement, en choisir un, ou en créer un.

## Pistes

- **Modèles canvas** (`templates/`) : composants réutilisables (`templates/components/`) et apps vides (`templates/apps/`, une ou deux : tablette, téléphone), créées une fois dans Studio puis extraites. `pp apps new <Nom> [--template]` copie le modèle dans `apps/<Nom>/` (nouvel identifiant, nom), le déclare dans la solution du projet (`CanvasApp` de `customizations.xml`), puis `pp push`. Déclaration à vérifier par un aller-retour Studio. Voir aussi `pac canvas create` (app générée depuis une table, à évaluer).
- **Référence des contrôles générée** depuis `reference/controls/controls.json`, hiérarchisée pour qu'un dev ou un agent choisisse vite ses contrôles sans parcourir 3 000 propriétés (index par famille et par usage, modernes d'abord, puis une page par contrôle).
- **Référentiel enrichi** avec la doc Microsoft, utilisable par les devs comme par l'IA. Base : `_upstream/canvas-apps/references/` (ControlGuide : enums, propriétés divergentes, versions ; dépannage Layout, GridLayout, Power Fx ; table d'erreurs de YamlSyntax).
- **Formulaires et vues** des tables : y placer les colonnes créées par `pp tables`.
- **`pp release`** : version, pack managed, import avec un fichier de settings par environnement (`pac solution create-settings`).
- **Rôles de sécurité** : rôles et privilèges par table, déclarés en YAML, sur le modèle de `pp tables`.
- **Données** : petit outil, `pp data push` (upsert depuis CSV/YAML sur les clés alternatives) et, en même temps, la récupération des données (`pp data pull` ou requêtes). Utile pour déboguer et pour inspecter l'existant avant de générer des données de test. Technique à choisir : Web API Dataverse, `pac power-fx`…
- **`pp doc`** : Markdown et diagramme ER (Mermaid) générés depuis `tables/*.yaml` et les apps.
- **`pp diff`** : comparer la solution entre deux environnements, ou avec Git.
- **Variables d'environnement et références de connexion** : les déclarer et les vérifier. Prérequis de `pp release` (valeurs par environnement).
- **Tables, modifications destructives** : mode explicite (`--destructive`, avec confirmation) pour supprimer une colonne, changer un type…
- **Tables, logique** : règles métier.
- **Contexte pour l'IA** : résumé du projet généré automatiquement (tables, apps, écrans, variables), lu par l'IA avant de coder. Rejoint `pp doc`.
- Lointain : composants PCF, apps model-driven (sitemap, formulaires, vues), plugins .NET, ressources web.
