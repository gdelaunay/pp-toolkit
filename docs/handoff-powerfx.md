# Passation : typage Power Fx (validation des formules)

Objectif (ROADMAP, point 3) : vérifier les formules des `*.pa.yaml` hors Studio (noms, types, colonnes des tables), diagnostics JSON au format des validateurs.

## Déjà en place

- Validateurs canvas : `pa-yaml-schema` (structure), `pa-controls` (contrôles, propriétés, enums, variantes ; catalogue `reference/controls/`), `pa-qa` (QAChecks), `pa-datasources` (tables des apps ↔ `tables/*.yaml`). Format : `validators/index.mjs`.
- Les formules ne sont analysées par personne : c'est le trou à combler (colonnes, `ThisItem`, types, fonctions).

## Matière disponible

- **Types des contrôles** : `reference/controls/controls.json` (type de chaque propriété, enums et valeurs), `app-screen.json` (App, Screen). Types notés `Behavior` = formules d'action (`OnSelect`…).
- **Types des tables** : `apps/<App>/app.msapr` (zip, lecture : `core/zip.mjs`) → `References/DataSources.json`, entrées `NativeCDSDataSourceInfo`. `TableDefinition` est une **chaîne JSON** dont `EntityMetadata` est **encore une chaîne JSON** (parser deux fois) : attributs, relations, choix (`PicklistOptionSetAttribute`…). `Name` = nom de la source dans les formules (nom d'affichage, ex. « Priority Levels »), `LogicalName` = nom logique.
- Les formules désignent tables et colonnes par leur **nom d'affichage** (`'Date de début'`), pas le nom logique.

## Environnement

- .NET 10 SDK installé **sans admin** dans `%LOCALAPPDATA%\Microsoft\dotnet` (hors PATH) : appeler `dotnet.exe` par son chemin complet, `DOTNET_ROOT` vers ce dossier. Pas de droits admin sur le poste.
- Moteur : packages NuGet open source `Microsoft.PowerFx.*` (repo microsoft/Power-Fx). Les fonctions et contrôles propres aux canvas ne sont pas tous dans le moteur open source : à vérifier en premier.
- Oracle pour comparer : `compile_canvas` du MCP `canvas-authoring` (déclaré en portée locale, exige une app ouverte dans Studio avec coédition). App de test : `TestComposants` sur dev-gd. Il ne vérifie les formules que si la structure est correcte. Toujours y laisser une erreur volontaire pour ne rien appliquer à l'app.
- Environnement de test : uniquement **dev-gd** (`https://dev-gd.crm12.dynamics.com/`), solution `PpTestPush`, profil pac n°2. `az login --allow-no-subscriptions --tenant goulwendelaunayoutlook.onmicrosoft.com`.

## Pièges rencontrés

- Bash (Git Bash) sur Windows : un heredoc peut perdre des `\` ; écrire les fichiers JS avec l'outil d'écriture.
- `pac canvas download --name "<App>"` permet de récupérer une vraie app en lecture seule pour tester.
