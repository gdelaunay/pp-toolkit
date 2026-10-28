# Validation des formules Power Fx

`pp validate` vérifie les formules des canvas apps (`apps/<App>/Src/*.pa.yaml`) sans Studio : noms, colonnes des tables, types attendus par les propriétés, fonctions d'action mal placées. Validateur `pa-formulas`, moteur `engine/fx/`.

```
pp validate                         # tout le projet
pp validate apps/MonApp/Src/Accueil.pa.yaml
```

Exemple de sortie :

```
apps/MonApp/Src/Accueil.pa.yaml:16:17: error: lblTitre.X : Le nom n'est pas valide. « lblInconnu » n'est pas reconnu. [pa-formulas/ErrInvalidName]
```

## Pourquoi un moteur à part

Power Fx est open source (`microsoft/Power-Fx`, paquets NuGet `Microsoft.PowerFx.*`), mais ce qui est publié, c'est **le langage** : parseur, typage, fonctions génériques (`Filter`, `If`, `Text`…). Tout ce qui fait une canvas app est dans le code fermé de Studio :

- les contrôles et leurs propriétés, `Self`, `Parent`, `ThisItem` ;
- les fonctions canvas : `Navigate`, `Notify`, `SubmitForm`, `Choices`, `User()`… ;
- les variables de contexte, les collections, les formules nommées ;
- les sources Dataverse désignées par leurs noms d'affichage, les choix ;
- les enums canvas : `ScreenTransition`, `DisplayMode`, `Align`…

Le moteur open source applique même des règles plus strictes que Studio. Par exemple, il limite `Filter` à deux arguments. `engine/fx/` reconstruit donc cette couche « Studio » autour du langage.

Le vrai compilateur (`compile_canvas` du MCP `canvas-authoring`) exige une session Studio ouverte. Il sert d'oracle pour vérifier ce moteur, pas de moteur.

## Fonctionnement

```
*.pa.yaml + app.msapr ──► pa-formulas (Node) ──JSON──► engine/fx (.NET) ──JSON──► diagnostics
                          modèle de l'app                typage Power Fx
```

1. **Modèle** (`validators/pa-formulas/model.mjs`). Toute l'app est chargée, même si un seul fichier est demandé, car les formules d'un écran voient les contrôles des autres. Le modèle contient :
   - chaque élément (App, écran, contrôle) : son type, son parent, son écran, ses propriétés lisibles et leur type (catalogue `reference/controls/`), le texte de ses formules ;
   - la portée `ThisItem` : la galerie la plus proche (lignes de `Items`) ou le formulaire le plus proche (lignes de `DataSource`) ;
   - les sources de `app.msapr` → `References/DataSources.json`, écrites par Studio à l'ajout d'une source (format détaillé dans `docs/handoff-datasources.md`) :
     - tables Dataverse (`NativeCDSDataSourceInfo`) : colonnes tirées des métadonnées embarquées, noms d'affichage exacts de Studio (`NativeCDSDataSourceInfoNameMapping`), lookups nommés par leur propriété de navigation, relations 1-N, colonnes image et fichier ;
     - choix (`OptionSetInfo`) : nom dans les formules (« Statut (Projets pp) », choix global par son nom d'affichage), valeurs, choix Oui/Non ;
     - autres sources (connecteurs, Excel…) : noms connus, non typés ;
     - thèmes de `ModernThemes.json` ;
   - les enums du catalogue des contrôles.
2. **Typage** (`engine/fx/`, `Microsoft.PowerFx.Core` 1.8.1) :
   - Symboles : contrôles et écrans (records de leurs propriétés), `App`, tables, signaux (`Location`, `Connection`, `Host`…), enums, fonctions canvas.
   - Inférence en plusieurs passes jusqu'à stabilité :
     - `Set` → variables globales ;
     - `UpdateContext`, et le 3e argument de `Navigate` → variables de contexte de l'écran ;
     - `Collect` et `ClearCollect` → collections, avec l'union des colonnes ;
     - `App.Formulas` → formules nommées ;
     - `Items` et `DataSource` → `ThisItem`, `Selected`, `SelectedItems`, `AllItems`, `LastSubmit`.
   - Vérification de chaque formule (`ThisItem.` obligatoire pour les colonnes de la ligne, comme dans Studio) :
     - les propriétés `On…` sont des propriétés d'action : enchaînement par `;` permis ;
     - ailleurs, une fonction d'action (`Navigate`, `Patch`…) est une erreur ;
     - le type attendu est imposé pour Text, Number, Boolean, Color, DateTime et Date ;
3. **Positions** : chaque ligne de formule est retrouvée dans la source YAML (scalaire simple ou bloc `|-`), donc ligne et colonne sont exactes et cliquables dans Zed.

Le moteur se compile seul au premier `pp validate` puis à chaque modification de ses sources (`engine/fx/bin/out`, ignoré par Git). `dotnet` est cherché dans le PATH, puis dans `DOTNET_ROOT`, `%LOCALAPPDATA%\Microsoft\dotnet` et `~/.dotnet`. Sans SDK .NET, un avertissement est affiché et les autres validateurs tournent normalement.

### Fichiers

| Fichier | Rôle |
|---|---|
| `validators/pa-formulas/index.mjs` | Validateur : regroupe par app, lance le moteur, replace les diagnostics dans les fichiers |
| `validators/pa-formulas/model.mjs` | Modèle de l'app (YAML, catalogue, `app.msapr`) |
| `validators/pa-formulas/test.mjs` | Test de non-régression sur `fixtures/apps/Test` |
| `engine/fx/index.mjs` | Recherche de dotnet, compilation, appel |
| `engine/fx/AppChecker.cs` | Symboles, inférence, vérification, filtrage des erreurs |
| `engine/fx/CanvasEngine.cs` | Règles de Studio : `Self`/`Parent`, `Filter` à plusieurs conditions |
| `engine/fx/CanvasLibrary.cs` | Fonctions canvas, enums canvas, signaux |
| `engine/fx/Types.cs` | Types du catalogue et colonnes Dataverse → types Power Fx |
| `engine/fx/Model.cs` | Format du JSON échangé |

## Choix

- **Pas de fausse erreur plutôt que l'exhaustivité.** Une erreur qui touche un élément non modélisé est ignorée. C'est le cas d'un champ non typé, d'une source opaque, d'un connecteur ajouté à l'app (`Office365Users.…` ; absent de l'app, c'est une erreur, comme dans Studio), d'un composant ou d'une ligne de galerie inconnue. Une variable dont le type n'a pas pu être inféré est déclarée « différée » : elle existe, mais ses usages ne sont pas vérifiés.
- **Bruit retiré** :
  - avertissements du moteur ;
  - `Table.Colonne`, déprécié dans le moteur mais permis par Studio ;
  - erreurs en cascade : `.` sur une valeur en erreur, comparaison avec Error ;
  - « arguments non valides » quand l'erreur précise de l'argument est déjà signalée.
- **Syntaxe en-US, messages en français.** Les `.pa.yaml` sont écrits en en-US (virgule pour séparer les arguments), comme Studio les exporte.
- **Coercitions de Power Fx admises** : du texte dans une propriété Number n'est pas signalé. Confirmé par l'oracle : Studio fait de même.
- **Accès aux internes du moteur** : `Krafs.Publicizer` rend accessibles `TexlFunction`, `DType` et le binder. C'est nécessaire pour déclarer les fonctions canvas et brancher `Self`/`Parent`. Contrepartie : une montée de version du moteur peut casser `CanvasEngine.cs` et `CanvasLibrary.cs`.

## État

Fait :

- noms inconnus (contrôles, écrans, variables, colonnes, enums), colonne sans `ThisItem.` dans une galerie ;
- colonnes Dataverse par nom d'affichage ou logique, lookups et relations 1-N sur un niveau, choix (`Choices`, enums des choix, choix Oui/Non utilisables comme booléens), colonnes image et fichier ;
- `Patch` : colonne inexistante, type de valeur incompatible ;
- type attendu par la propriété ;
- conflit de type entre deux `Set` de la même variable ;
- fonction d'action hors d'une propriété d'action ;
- formules nommées et appels des fonctions utilisateur de `App.Formulas` ;
- premier argument des fonctions qui attendent un contrôle ou un écran (`Navigate`, `Reset`…).

**Comparé à `compile_canvas`** (TestComposants, dev-gd, 28/10/2026), trois batteries de formules, dont une sur Dataverse (« Projets pp », « Tâches pp », « Contacts ») : mêmes erreurs, aux écarts assumés près (ci-dessous). Ce que l'oracle a établi :

- colonnes implicites refusées dans une galerie : `ThisItem.Titre` obligatoire, `Titre` seul est une erreur ;
- `Set` d'un record puis d'un autre record aux champs différents : accepté (union). `Set` d'un nombre puis d'un texte : erreur, que Studio place sur le **premier** `Set` et ce validateur sur le second ;
- valeur d'un autre enum (`Align: =DisplayMode.Edit`) : acceptée ;
- coercitions acceptées : texte, booléen ou date dans une propriété Number, nombre dans Text. Refusées : texte dans Color, table dans Number ;
- arguments : `Navigate("Ecran2")`, `Navigate(Ecran2, 3)` et `Reset(5)` sont refusés, `Notify(123, "x")` et `Launch(1)` acceptés ;
- fonctions utilisateur de `App.Formulas` (`fxDouble(x: Number): Number = x * 2;`) : utilisables partout ;
- `Collect` de types incompatibles dans une même collection : erreur ; colonnes en plus : acceptées ;
- connecteur absent de l'app (`Office365Users.MyProfileV2()`) : fonction inconnue ;
- Dataverse :
  - choix Oui/Non (`Actif`) : utilisable comme booléen (`Visible: =ThisItem.Actif`, `Filter(T, Actif)`, `Actif = true`, `Patch(…, {Actif: true})`), comme texte, et comparable à `'Actif (Projets pp)'.'Actif (oui)'` ;
  - choix en propriété Text : accepté ; `Statut = "Actif"` : simple avertissement ; `Patch(…, {Statut: "Brouillon"})` : erreur ;
  - lookup vers une table absente de l'app (`Client` → account, `'Created By'` → systemuser) ou polymorphe (`Owner`) : la colonne existe (`IsBlank` passe), mais tout accès à un champ est une erreur ;
  - relation 1-N (`ThisItem.'Tâches pp'`) : table (`CountRows` passe, en Text c'est une erreur) ;
  - image en propriété Image, `Contrat.FileName` (fichier) : acceptés ; nom logique (`ThisItem.pptst_nom`) : accepté ;
  - `Patch` : colonne inexistante, texte dans une colonne Devise : erreurs.

Écarts assumés :

- l'emplacement d'un conflit de `Set` (Studio : premier `Set` ; ici : celui qui contredit le premier type inféré) ;
- `Patch` avec plusieurs colonnes fausses : seule la première est signalée ;
- les erreurs restent à la formule près, pas toujours au même caractère que Studio.

Vérifié aussi par le test de non-régression (`node validators/pa-formulas/test.mjs [-v]`) : chaque ligne marquée `attendu` (commentaire `#` en YAML ou `//` en Power Fx) doit porter une erreur, et les autres lignes aucune. Le `.msapr` de l'app de test est une copie exacte de celui de TestComposants après ajout des trois tables dans Studio. Les dossiers `fixtures` sont exclus de `pp validate` (`core/fs.mjs`).

## Limites

- **Arguments des fonctions canvas peu vérifiés.** Sont contrôlés : le nombre d'arguments, le premier argument de `Navigate`, `Reset`, `SetFocus`, `Select` et des fonctions de formulaire (un contrôle ou un écran), la transition de `Navigate`. Le reste n'est pas contrôlé. Chaque signature ajoutée doit d'abord être confirmée par `compile_canvas`.
- **Fonctions utilisateur** : signatures déclarées (appels typés), corps non vérifiés. Types utilisateur non gérés.
- **`Patch` sur plusieurs colonnes fausses** : seule la première erreur est signalée.
- **Composants et PCF** non typés.
- **Lookups et relations** : un seul niveau (`ThisItem.Projet.Nom`, pas `ThisItem.Projet.Client.…`).
- **Une table n'est connue que si elle est dans le `.msapr`**, donc ajoutée à l'app (dans Studio aujourd'hui ; hors ligne : `docs/handoff-datasources.md`). Après une modification de la table dans Dataverse, les métadonnées de l'app restent celles de l'ajout jusqu'à un rafraîchissement dans Studio.
- **Sources hors Dataverse** (SharePoint, SQL, Excel, connecteurs) non typées.
- **Délégation** non analysée (Studio en fait des avertissements).

## Suite

1. **Ajouter les tables Dataverse à l'app hors Studio** : `docs/handoff-datasources.md`. C'est ce qui boucle le cycle `tables/*.yaml` → Dataverse → app → validation hors ligne.
2. Autres signatures des fonctions canvas, chacune confirmée par l'oracle.
3. Corps des fonctions utilisateur, types utilisateur.
4. Lookups sur plusieurs niveaux (types paresseux).

## Oracle

Pour confirmer une règle : écrire les formules dans un dossier (`App.pa.yaml` + écrans), lancer `compile_canvas` du MCP `canvas-authoring` (connecté à TestComposants sur dev-gd), puis `pa-formulas` sur le même dossier placé sous `apps/<Nom>/Src`, avec le `.msapr` de l'app à côté. **Attention** : `compile_canvas` écrit dans la session de coédition, même avec des erreurs, et ce qui y est écrit peut finir enregistré dans l'app. N'utiliser qu'une app de test.

## Pièges

- PowerShell 5 : `Get-Content` sans `-Encoding utf8` lit en ANSI, et `Set-Content -Encoding utf8` ajoute un BOM. Résultat : accents abîmés. Modifier les fichiers avec un éditeur ou l'outil d'édition.
- pa.yaml : `: ` est interdit dans un scalaire simple (`=UpdateContext({a: 1})`). Utiliser un bloc `|-` dont la première ligne commence par `=`.
- Le catalogue des contrôles type les `On…` en Boolean. Les propriétés d'action sont donc reconnues à leur nom.
