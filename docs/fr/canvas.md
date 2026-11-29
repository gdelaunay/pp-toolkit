# Canvas apps

Les canvas apps se développent en local dans `apps/<App>/` : sources `.pa.yaml`, validation sans Studio, ajout de tables Dataverse, puis pack et push dans la solution.

```
apps/<App>/
  Src/*.pa.yaml       écrans, App, composants (pa.yaml v3.0), décompressés par pp pull
  <App>.msapr         reste de l'app : sources de données, thèmes, ressources (zip)
  datasources.yaml    tables Dataverse de l'app (facultatif, voir plus bas)
  settings.yaml       réglages de l'app, écran Paramètres de Studio (facultatif, voir plus bas)
  tests/*.yaml        tests Test Studio (facultatif, docs/tests.md)
```

## Cycle de travail

1. `pp pull` : exporte la solution et décompresse chaque `.msapp` dans `apps/<App>/` (`pac canvas unpack`, layout SourceCode). `datasources.yaml`, `settings.yaml` et `tests/` sont conservés.
2. Modifier les `.pa.yaml`, et si besoin les tables de l'app (`pp apps add-table`), ses réglages (`settings.yaml`) ou ses tests (`tests/`, voir [tests.md](tests.md)), puis `pp apps sync`.
3. `pp validate` : validateurs ci-dessous. `--file <fichier>` limite la validation à l'app qui contient ce fichier.
4. `pp pack` ou `pp push` : validation, repack des apps (`pac canvas pack`), puis pack de la solution et, pour `push`, import et publication. Une erreur de validation bloque.
5. Ouvrir l'app modifiée dans Studio (exigence de pac pour une app packée depuis le YAML), l'enregistrer et la publier (l'export de la solution prend la version publiée), puis `pp pull`.

## Nouvelle app

`pp apps new <Nom> [--format tablette|telephone] [--template <nom>]` crée une app d'après le modèle `templates/apps/<nom>/` (défaut : `canvas`, app vide ; un modèle a la même structure que celui-ci) (le format fixe taille, orientation et points de rupture ; réglages : voir [Réglages de l'app](#réglages-de-lapp)). Sources dans `apps/<préfixe>_<nom>_<5 hexa>/`, déclaration et `.msapp` dans la solution du projet. Ensuite, étapes 4 et 5 du cycle.

## Export hors solution

`pp apps export <App> [--out <fichier.zip>]` écrit le package qu'exporte le bouton « Exporter le package » de make.powerapps.com : `manifest.json` et `Microsoft.PowerApps/apps/<id>/` (`<id>.json`, `.msapp`, identités, image). Il s'importe par « Importer une app canvas », sans solution. Le `.msapp` est repacké depuis les sources ; le reste vient du `meta.xml` de la solution (défaut : `out/<App>.zip`). Code : `core/canvas-export.mjs`.

- Comme après `pp pack`, l'app importée est à ouvrir et enregistrer dans Studio.
- La clé de la ressource app du manifest et le numéro de son dossier forment une paire que le service vérifie (« internal server error » sinon) et qu'il calcule d'une façon inconnue : chaque package reprend une paire relevée sur un export Studio, qui ne désigne aucune app.
- Les bibliothèques ne s'exportent pas : Microsoft n'accepte pas en package les apps qui dépendent de Dataverse (flows, références de connexion…), et une app qui importe des composants de bibliothèque est signalée.
- Connexions, connecteurs personnalisés et tables Dataverse ne sont pas dans le package : ils doivent exister dans l'environnement cible ([doc Microsoft](https://learn.microsoft.com/power-apps/maker/canvas-apps/export-import-app)).

## Validateurs

| Validateur | Fichiers | Vérifie |
|---|---|---|
| `pa-yaml-schema` | `*.pa.yaml` | syntaxe YAML, schéma officiel pa.yaml v3.0 (remplace `pac canvas validate`, retiré) |
| `pa-controls` | `*.pa.yaml` | d'après le catalogue du paquet Pp.Canvas (`engine/fx/dist/reference/controls.json`) et `reference/controls/app-screen.json` (App, écrans) : contrôle connu, `Variant` et `Layout`, propriété inconnue ou en lecture seule, valeur d'enum littérale, imbrication. En avertissement : propriété acceptée par Studio mais sans effet (conteneur, autre variante) |
| `pa-qa` | `*.pa.yaml` | avertissements de `QAChecks.md` décidables sur le YAML : mise en page (tailles, défilement, FillPortions, galeries), accessibilité (`AccessibleLabel`), contraste |
| `pa-formulas` | `Src/*.pa.yaml`, `tests/*.yaml`, `tests/connectors/*.yaml` | typage Power Fx des formules : noms, colonnes, choix, types attendus, fonctions d'action, opérations des connecteurs ; réponses simulées des connecteurs. Moteur `engine/fx/` (runtime .NET 10). Doc : [powerfx.md](powerfx.md) |
| `pa-datasources` | `apps/<App>/*.msapr` | tables personnalisées de l'app décrites dans `tables/*.yaml` (avertissement) ; tables de `datasources.yaml` présentes dans le `.msapr` (erreur sinon : `pp apps sync`) |
| `pa-settings` | `apps/<App>/*.msapr` | `settings.yaml` bien formé, et ses valeurs présentes dans le `.msapr` (erreur sinon : `pp apps sync`) ; disposition fixe avec des conteneurs AutoLayout (avertissement) |
| `pa-libraries` | `apps/<App>/*.msapr` | composants importés d'une bibliothèque de `libraries/` : copie de l'app à jour avec la version publiée (erreur sinon : `pp apps sync`) |
| `pa-tests` | `apps/<App>/tests/*.yaml`, `apps/<App>/*.msapr` | schéma des suites de tests, unicité des noms et des GUID, `.msapr` synchronisé avec le YAML ([docs/tests.md](tests.md)) |

Les diagnostics s'affichent au format `fichier:ligne:col: error: message [validateur/règle]`, cliquable dans Zed. Ils ont été vérifiés contre le compilateur de Studio (`compile_canvas`, serveur MCP `canvas-authoring`, qui exige une session Studio ouverte). Écarts connus : section Limites de [powerfx.md](powerfx.md).

### Schéma pa.yaml corrigé

`reference/schemas/pa.schema.yaml` est le schéma publié par Microsoft, avec une correction : pour les propriétés personnalisées de composant de type `InputFunction` et `OutputFunction`, le schéma publié exige `ReturnType`, alors que Studio exige `DataType` et refuse `ReturnType` (« The keyword 'DataType' is required », « The schema keyword 'ReturnType' is not known or allowed in this context », relevé par `compile_canvas`). `Action` et `Event` gardent `ReturnType`, accepté par Studio. Studio écrit aussi `DisplayName` et `Description` sur chaque propriété personnalisée, et `Description` et `Default` sur chaque paramètre : sans eux, `compile_canvas` échoue sur une propriété nouvelle (« An unexpected error occurred »). Les blocs corrigés sont commentés `pp-toolkit` dans le schéma ; à reporter si le schéma est remplacé par une nouvelle version.

## Sources de données Dataverse

`apps/<App>/datasources.yaml` déclare les tables de l'app. `pp apps sync` les écrit dans le `.msapr` (`References/DataSources.json`) comme Studio le ferait. `pa-formulas` les voit tout de suite, hors ligne ; `pp pack` / `pp push` les envoient. Studio accepte ces entrées et ne les réécrit pas à l'enregistrement (vérifié).

```yaml
# apps/<App>/datasources.yaml
Tables:
  - pptst_ppprojet
  - contact
```

| Commande | Effet |
|---|---|
| `pp apps add-table <App> <table…>` | ajoute les tables à `datasources.yaml` (créé au besoin avec les tables déjà dans l'app), puis synchronise |
| `pp apps sync [App…] [--refresh]` | génère les tables déclarées absentes de l'app et écrit les réglages de `settings.yaml` (défaut : toutes les apps qui ont l'un des deux fichiers) ; tables de l'app absentes du fichier : retirées après confirmation (`--yes`). Les tables déjà présentes ne sont pas régénérées (hors ligne s'il n'y a rien à générer) : `--refresh` relit leur schéma dans l'environnement |
| `pp tables push` | après publication, régénère les tables modifiées dans les apps qui les utilisent |

`<App>` est le nom du dossier dans `apps/`, les tables sont désignées par leur nom logique.

### Format (`core/canvas-datasources.mjs`)

Relevé sur une app où Studio a ajouté trois tables : `validators/pa-formulas/fixtures/apps/Test/Test.msapr`. Test d'or en ligne : `node scripts/canvas-datasources-online-test.mjs`. Il compare les entrées générées au fixture, sans tenir compte de l'ordre des relations (variable côté serveur) ni des dérives connues de l'environnement après un import de solution.

- **`NativeCDSDataSourceInfo`** : `TableDefinition` contient les réponses brutes de la Web API **v9.0**, conservées en texte. Les requêtes sont celles de Studio : métadonnées de la table, six types de choix, vues (`statecode eq 0`, types 0/1/2/64, sans `queryapi`), vue publique par défaut, formulaires.
- **`NativeCDSDataSourceInfoNameMapping`** : noms utilisables dans les formules.
  - Colonnes : les colonnes dérivées (`AttributeOf`) sont exclues, sauf l'image. Sont aussi exclues les colonnes illisibles et les identifiants d'adresse.
  - Recherches : nom de navigation. Une recherche polymorphe (propriétaire, client) devient `_<colonne>_value`.
  - Relations 1-N et N-N : libellé de l'autre table.
  - `{Attachments}` si la table a des notes. Libellés en double : suffixés « (clé) ».
  - Tables cibles exclues : tables privées et `activityparty`, `processstage`, `sla`, `slakpiinstance`, `socialactivity`, `socialprofile`.
- **`OptionSetInfo`** : une entrée par choix, `Name` = nom du jeu d'options. Un choix global partagé par plusieurs tables a une seule entrée, avec une référence par table.
- **`ViewInfo`** : suffixe « (Affichages) », libellé de Studio en français.

Le `.msapr` est réécrit par `core/zip.mjs`, implémentation maison sans dépendance (archive réécrite en mémoire, pas de zip64) : seule l'entrée `DataSources.json` change, les autres sont recopiées telles quelles. Son format interne n'est pas documenté par Microsoft : une mise à jour de Studio ou de `pac` peut le changer.

## Réglages de l'app

`apps/<App>/settings.yaml` fixe des réglages de l'écran Paramètres de Studio. `pp apps sync` les écrit dans `msapp/Properties.json` du `.msapr` (et `Header.json` pour le moteur d'analyse), et reporte l'affichage dans les `Tags` du `meta.xml` de la solution ; seuls les réglages listés sont imposés, les autres gardent la valeur de l'app. `pa-settings` signale une valeur du `.msapr` différente du fichier : après `pp pull`, c'est un réglage changé dans Studio, à reporter dans `settings.yaml` ou à écraser par `pp apps sync`.

```yaml
# apps/<App>/settings.yaml
General:
  DataRowLimit: 2000          # Limite de lignes de données (1 à 2000)
  AppOnStart: true            # Activer la propriété App.OnStart
Display:
  Layout: Responsive          # Disposition de l'application : Responsive (Réactif) ou Fixed (Fixe)
  Orientation: Portrait       # Portrait ou Landscape
Updates:                      # onglet Mises à jour : valeur de l'indicateur
  ModernControls: true        # Contrôles et thèmes modernes
  DelayLoadScreens: true      # « Désactiver le chargement retardé » : Désactivé dans Studio = true
Flags:                        # indicateurs absents de l'écran, par leur clé de AppPreviewFlagsMap
  powerfxv1: false
```

Liste complète (libellés Studio, clés, défauts) : [reference/app-settings.md](../../reference/app-settings.md).

- **Mises à jour** : la valeur est celle de l'indicateur, pas celle du bouton. Les libellés « Désactiver… » (onglet Mis hors service) sont inversés : `DelayLoadScreens: true` correspond à « Désactiver le chargement retardé » sur Désactivé.
- **Orientation** : `pp apps sync` permute largeur et hauteur sans toucher aux contrôles. Studio, lui, réduit tous les contrôles à chaque changement d'orientation, sans les restaurer au retour.
- **Dépendances** : `Updates.NewAnalysisEngine: false` exige `ModernControls` et `UserDefinedTypes` à false (Studio refuse sinon) ; `pa-settings` le signale et `pp apps sync` refuse d'écrire.
- **Hors connexion** (`General.Offline`) : seul l'indicateur est écrit. Studio, lui, ajoute à l'activation un écran avec un bouton de synchronisation.
- **Non gérés** : nom, icône et couleurs (`PublishInfo.json`, `meta.xml`), co-écriture (`meta.xml` de la solution).
- **Après `pp push`** : Studio garde les réglages écrits hors Studio. Publier sans rien modifier ne réenregistre pas l'app : la version de pac est publiée telle quelle.
- **Modèle** : `templates/apps/canvas/settings.yaml`, copié et appliqué par `pp apps new` : disposition réactive, limite de lignes à 2000, contrôles modernes, `App.OnStart` désactivé (démarrage par `App.StartScreen` et les formules nommées de `App.Formulas` ; actions de lancement dans `OnVisible` du premier écran, avec un garde puisqu'il se relance à chaque affichage). Power Fx 1.0 (`powerfxv1`) n'est pas activé, et `settings.yaml` le refuse : Studio ne le propose pas et une app poussée avec l'indicateur ne s'ouvre plus correctement.

Code : `core/canvas-settings.mjs` (catalogue des réglages).

## Tests Test Studio

Les tests d'interface se déclarent dans `apps/<App>/tests/*.yaml` (une suite par fichier, propriétés globales dans `_app.yaml`) et sont écrits dans le `.msapr` par `pp apps sync` / `pp apps tests sync`, puis joués dans Studio ou via le play link. Tests créés dans Studio : `pp apps tests pull`. Format, commandes, identifiants et limites : [docs/tests.md](tests.md).

## Bibliothèques de composants

Une bibliothèque est une canvas app de type bibliothèque (`CanvasAppType` 1 dans son `meta.xml`). `pp pull` la décompresse dans `libraries/<Lib>/` ; même cycle que les apps (composants dans `Src/Components/*.pa.yaml`, validateurs, pack, puis ouverture, enregistrement et publication dans Studio). `pp libraries new <Nom>` en crée une dans la solution, avec un composant vide `Composant1` comme Studio (sans composant, Studio ne l'enregistre pas).

Une app qui importe un composant en garde une copie dans son `.msapr` (`msapp/Components/<id>.json`, absente des `.pa.yaml`), liée à la bibliothèque par `LibraryDependencies` (`Properties.json`) ; dans le `.pa.yaml`, l'instance porte `ComponentLibraryUniqueName`. Doc Microsoft : [Component library ALM](https://learn.microsoft.com/power-apps/maker/canvas-apps/component-library-alm).

- **Mise à jour** : une fois la bibliothèque publiée dans Studio et récupérée par `pp pull`, `pp apps sync` recopie sa définition dans les apps qui l'importent, comme le bouton « Mettre à jour » de Studio (définition, copies portées par les instances, modèle, version notée dans `LibraryDependencies`). La copie vient du `.msapr` de la bibliothèque : une modification de ses sources non publiée n'est pas propagée. `pa-libraries` signale une app en retard.
- **Typage et tests** : `pa-formulas` type les instances (repérées par `ComponentLibraryUniqueName`) d'après les sources de la bibliothèque (`libraries/<Lib>/Src/Components/`) ; `pp apps tests run` les exécute d'après ces mêmes sources. Bibliothèque hors du projet : instances non typées, opaques à l'exécution.
- **Import et retrait** d'un composant dans une app : dans Studio.

Code : `core/canvas-libraries.mjs`.

## Limites

- Actions liées à une table (`WadlMetadata`, `ApiId`, `CdsActionInfo`, présents sur Contacts) : non supportées. Pour les appeler, ajouter la table depuis Studio.
- Sources de données : Dataverse de l'environnement courant uniquement (`default.cds`). Les connecteurs et les autres environnements exigent une référence de connexion.
