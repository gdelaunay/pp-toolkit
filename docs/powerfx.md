# Validation des formules Power Fx

Le validateur `pa-formulas` vérifie les formules des canvas apps (`apps/<App>/Src/*.pa.yaml`) sans Studio : noms, colonnes des tables, types attendus par les propriétés, fonctions d'action. Il s'appuie sur le moteur `engine/fx/`.

```
pp validate                                   # tout le projet
pp validate apps/MonApp/Src/Accueil.pa.yaml   # un fichier (l'app entière est chargée)
```

```
apps/MonApp/Src/Accueil.pa.yaml:16:17: error: lblTitre.X : Le nom n'est pas valide. « lblInconnu » n'est pas reconnu. [pa-formulas/ErrInvalidName]
```

Prérequis : SDK .NET 10. `dotnet` est cherché dans le PATH, `DOTNET_ROOT`, `%LOCALAPPDATA%\Microsoft\dotnet` puis `~/.dotnet`. Sans SDK, ou si le moteur ne compile pas, le validateur émet une erreur par app (formules non vérifiées : pack et push bloqués) et les autres validateurs s'exécutent normalement.

## Principe

Le moteur open source de Microsoft (`Microsoft.PowerFx.Core`) fournit le langage : parseur, système de types, fonctions génériques. Ce qui est propre aux canvas apps relève de Studio et n'est pas publié :

- contrôles et propriétés, `Self`, `Parent`, `ThisItem` ;
- fonctions canvas (`Navigate`, `Notify`, `SubmitForm`, `Choices`, `User`…) ;
- variables de contexte, collections, formules nommées ;
- sources Dataverse (noms d'affichage, choix) ;
- enums canvas (`ScreenTransition`, `DisplayMode`…).

`engine/fx/` ajoute cette couche au moteur. Ses règles reproduisent le comportement du compilateur de Studio (`compile_canvas`, voir [Maintenance](#maintenance)), y compris quand Studio est plus permissif que le moteur open source.

## Architecture

```
*.pa.yaml + app.msapr ──► pa-formulas (Node) ──JSON──► engine/fx (.NET) ──JSON──► diagnostics
                          modèle de l'app                typage
```

### Modèle de l'app (`validators/pa-formulas/model.mjs`)

Toute l'app est chargée, car une formule peut référencer les contrôles des autres écrans. Seuls les fichiers demandés sont signalés.

- **Éléments** (App, écrans, contrôles) : type, parent, écran, propriétés lisibles et leur type (catalogue `reference/controls/`), texte des formules.
- **Portée `ThisItem`** : galerie englobante (lignes de `Items`) ou formulaire englobant (lignes de `DataSource`).
- **Sources** (`app.msapr` → `References/DataSources.json`, écrit par Studio ; format : [canvas.md](canvas.md#format-corecanvas-datasourcesmjs)) :
  - tables Dataverse (`NativeCDSDataSourceInfo`) : colonnes des métadonnées embarquées, noms d'affichage de Studio (`NativeCDSDataSourceInfoNameMapping`), lookups (nom de navigation), relations 1-N, colonnes image et fichier ;
  - choix (`OptionSetInfo`) : nom dans les formules (« Statut (Projets pp) » ; choix global : son nom d'affichage), valeurs, choix Oui/Non ;
  - autres sources (connecteurs, Excel…) et thèmes (`ModernThemes.json`) : noms connus, non typés.
- **Enums** du catalogue des contrôles.

### Typage (`engine/fx/`, `Microsoft.PowerFx.Core` 1.8.1)

1. Symboles : contrôles et écrans (records de leurs propriétés), `App`, tables, signaux (`Location`, `Connection`, `Host`…), enums, fonctions canvas, fonctions utilisateur de `App.Formulas`.
2. Inférence, en passes successives jusqu'à stabilité :
   - `Set` → variables globales ;
   - `UpdateContext` et 3e argument de `Navigate` → variables de contexte de l'écran ;
   - `Collect`, `ClearCollect` → collections (union des colonnes) ;
   - `App.Formulas` → formules nommées ;
   - `Items`, `DataSource` → `ThisItem`, `Selected`, `SelectedItems`, `AllItems`, `LastSubmit`.
3. Vérification de chaque formule, avec le type attendu par la propriété.

Syntaxe en-US (virgule entre les arguments, comme les `.pa.yaml` exportés), messages en français.

### Version du langage : Power Fx 1.0

Le moteur applique les règles de **Power Fx 1.0** (`Features.PowerFxV1`, `engine/fx/AppChecker.cs`) : typage plus strict, gestion des valeurs vides et conversions entre enregistrements et tables de la version stabilisée du langage. Les canvas apps, elles, tournent par défaut en mode compatibilité (règles antérieures) : Power Fx 1.0 est un réglage de l'app, l'indicateur `powerfxv1` de `AppPreviewFlagsMap`, sans libellé dans l'écran Paramètres de Studio (réglable par `Flags: powerfxv1: true` dans `settings.yaml`, voir [canvas.md](canvas.md#réglages-de-lapp)).

Le validateur suit l'indicateur de l'app (lu dans le `.msapr`) : en mode compatibilité, une comparaison de valeurs simples de types différents (`1 = "1"`, `true = 1`, date et texte, couleur et texte) est un avertissement, comme dans Studio ; en Power Fx 1.0, une erreur. Comparé à `compile_canvas` sur 34 formules sensibles (valeurs vides, conversions record/table, comparaisons) en mode compatibilité : mêmes résultats, sauf `CountRows({a:1})` (record pour une table), refusé par Studio, accepté ici. Le mode Power Fx 1.0 n'a pas encore été comparé : les deux apps de test passées en `powerfxv1` (poussées depuis le YAML, sans avoir été enregistrées dans Studio, ce que la doc du MCP exige) ont fait échouer `compile_canvas` (« An unexpected error occurred ») et Studio ; la doc ne mentionne aucune limite liée à Power Fx 1.0. `powerfxv1` reste désactivé dans le modèle de `pp apps new`.

### Positions

Chaque ligne de formule est retrouvée dans la source YAML (scalaire simple ou bloc `|-`) : ligne et colonne pointent sur l'erreur.

### Fichiers

| Fichier | Rôle |
|---|---|
| `validators/pa-formulas/index.mjs` | Validateur : regroupement par app, appel du moteur, positions |
| `validators/pa-formulas/model.mjs` | Modèle de l'app (YAML, catalogue, `app.msapr`) |
| `validators/pa-formulas/test.mjs` | Test de non-régression |
| `engine/fx/index.mjs` | Recherche de dotnet, compilation à la demande (`engine/fx/bin/out`), appel |
| `engine/fx/AppChecker.cs` | Symboles, inférence, vérification, filtrage des erreurs |
| `engine/fx/CanvasEngine.cs` | `Self`/`Parent`, `Filter` à plusieurs conditions |
| `engine/fx/CanvasLibrary.cs` | Fonctions canvas, enums canvas, signaux |
| `engine/fx/Types.cs` | Types du catalogue et colonnes Dataverse → types Power Fx |
| `engine/fx/Model.cs` | Format du JSON échangé |

## Règles

### Erreurs signalées

- Nom inconnu : contrôle, écran, variable, colonne, valeur d'enum ou de choix.
- Colonne de la ligne sans `ThisItem.` dans une galerie (`Titre` au lieu de `ThisItem.Titre`).
- Type incompatible avec la propriété : texte dans Color, table dans Number, record dans Text…
- Fonction d'action (`Navigate`, `Set`, `Patch`…) hors d'une propriété d'action (`On…`).
- Variable affectée par `Set` avec des types incompatibles (nombre puis texte).
- `Collect` de types incompatibles dans une même collection.
- `Patch` : colonne inexistante, valeur du mauvais type (texte dans une colonne Devise ou un choix).
- Premier argument non contrôle et non écran pour `Navigate`, `Reset`, `SetFocus`, `Select` et les fonctions de formulaire ; transition numérique ou booléenne dans `Navigate`.
- Arguments des fonctions canvas : contrôle, record, table ou valeur simple attendus selon la position (`Notify(lblX)`, `UpdateContext("x")`, `Defaults(5)`, `SaveData("x", "n")`). Signatures dans `CanvasLibrary.Functions`.
- `Reset` d'un contrôle non réinitialisable (bouton, label, icône, image, formulaire, conteneur…). Contrôles acceptés relevés par `compile_canvas` sur les 113 contrôles du catalogue (`AppChecker.ResettableControls`) ; composants et contrôles hors catalogue non signalés.
- Composants locaux (`ComponentDefinitions`) : propriété inconnue d'une instance ou de la définition (`carte1.Inexistant`, `cmpCarte.Inconnu`), type des propriétés Input/Output (`DataType`). Fonctions (`OutputFunction`, `InputFunction`, `Action`, `Event`) : nombre d'arguments (tous obligatoires, même avec `Default`), type des arguments (conversions de Studio : Text et Boolean acceptés pour Number, record refusé), type de retour, corps vérifié avec ses paramètres en portée (dans la définition pour `OutputFunction` et `Action`, sur l'instance pour `InputFunction` et `Event`). Action et événement : appel réservé aux propriétés d'action. Fonction d'entrée et événement : appelables seulement depuis le composant (`cmpCarte.Calculer(1)`), action seulement depuis l'app (`carte1.Enregistrer("a")`) ; ailleurs, fonction inconnue (Studio : « accessible uniquement à partir d'un composant »). Comparé à `compile_canvas` : mêmes erreurs ; Studio signale une erreur du corps sur la définition et sur chaque instance, nous une fois.
- Accès à un champ d'un lookup vers une table absente de l'app (`Client` → account) ou polymorphe (`Owner`).
- Colonne inconnue au bout d'une chaîne de lookups et de relations (`ThisItem.Projet.Client.Inconnu`), jusqu'à 4 niveaux.
- Relation 1-N employée comme valeur simple (table dans une propriété Text).
- Appel d'un connecteur absent de l'app.
- Erreurs dans les formules nommées de `App.Formulas`.
- Fonctions utilisateur : appel avec de mauvais arguments, erreur dans le corps (paramètres en portée), corps incompatible avec le type de retour. Fonctions impératives (`Nom(): Void = { … }`) vérifiées comme des propriétés d'action.
- Types utilisateur (`Personne := Type({Nom: Text})`) : champ inconnu, record incompatible.

### Accepté, comme dans Studio

- Coercitions : texte, booléen ou date dans une propriété Number, nombre dans Text, choix dans Text.
- Valeur d'un autre enum dans une propriété d'enum (`Align: =DisplayMode.Edit`).
- `Set` successifs d'une variable avec des records aux champs différents (union des champs).
- Colonnes supplémentaires dans `Collect`.
- `Filter` avec plusieurs conditions ; colonnes de la table en portée dans `RemoveIf` et `UpdateIf`.
- `Patch(T, ThisItem, …)` dans une galerie (la ligne porte `IsSelected`, absent de la table).
- Valeurs simples entre elles dans les arguments des fonctions canvas (`Notify(123)`, `Launch(1)`) : seuls les records et tables y sont refusés.
- Choix Oui/Non employé comme booléen (`Visible: =ThisItem.Actif`, `Filter(T, Actif)`, `Patch(…, {Actif: true})`) ou comparé à sa valeur (`'Actif (Projets pp)'.'Actif (oui)'`).
- Choix comparé à un texte (`Statut = "Actif"` ; avertissement dans Studio, non signalé ici).
- `Table.Colonne`.
- Nom logique d'une colonne (`ThisItem.pptst_nom`).

### Non signalé

Une erreur qui touche un élément non modélisé n'est pas signalée, pour éviter les faux positifs :

- champ non typé (records et tables du catalogue sans structure) ;
- source non Dataverse, connecteur ajouté à l'app ;
- composant de bibliothèque, partie non typée d'un composant local (voir Limites), contrôle hors catalogue ;
- variable dont le type n'a pas pu être inféré ;
- ligne de galerie dont `Items` n'a pas pu être typé.

Sont aussi retirés : les avertissements du moteur, les erreurs en cascade d'une autre erreur, et « arguments non valides » lorsque l'erreur de l'argument est signalée.

### Différences avec Studio

- Conflit de `Set` : Studio signale le premier `Set`, ce validateur le `Set` qui contredit le type inféré.
- `Patch` avec plusieurs colonnes erronées : seule la première est signalée.
- La colonne d'une erreur peut différer de celle de Studio ; la formule est la même.

## Limites

- Arguments des fonctions canvas : nature vérifiée (contrôle, record, table, valeur simple), pas le type précis. `GroupBy` et `Ungroup` non typés.
- Lookups et relations : 4 niveaux. Les types sont construits à l'avance (les types paresseux du moteur font boucler `Patch`) ; au-delà, champ inconnu signalé à tort.
- Composants locaux : propriétés Input/Output typées (Text, Number, Boolean, DateAndTime, Color, Currency, Image ; les autres non typées). Accès à l'app depuis un composant (`AccessAppScope`) non contrôlé.
- Composants de bibliothèque et PCF non typés.
- Sources hors Dataverse non typées.
- Une table n'est connue que si elle figure dans le `.msapr` de l'app. Ses colonnes sont celles enregistrées à l'ajout de la source ou au dernier rafraîchissement dans Studio.
- Délégation non analysée.

Évolutions prévues : `ROADMAP.md`.

## Maintenance

### Test de non-régression

```
node validators/pa-formulas/test.mjs [-v]
```

App de test : `validators/pa-formulas/fixtures/apps/Test`. Chaque ligne marquée `attendu` (commentaire `#` en YAML, `//` en Power Fx) doit porter au moins une erreur, les autres aucune. Le `.msapr` est celui d'une app réelle avec trois tables Dataverse (`Projets pp`, `Tâches pp`, `Contacts`). Les dossiers `fixtures` sont exclus de `pp validate`.

### Vérification contre Studio

Toute règle ajoutée se vérifie avec `compile_canvas` (MCP `canvas-authoring`, app ouverte dans Studio avec coédition) :

1. écrire les formules de test dans un dossier `apps/<Nom>/Src` (`App.pa.yaml` et écrans), avec le `.msapr` de l'app à côté ;
2. lancer `compile_canvas` sur `Src` et `pa-formulas` sur les mêmes fichiers ;
3. comparer les erreurs, propriété par propriété.

`compile_canvas` écrit dans la session de coédition, même en cas d'erreur : n'utiliser qu'une app de test (TestComposants sur dev-gd).

### Montée de version du moteur

`Krafs.Publicizer` donne accès aux membres internes de `Microsoft.PowerFx.Core` (`TexlFunction`, `DType`, binder), nécessaires aux fonctions canvas, à `Self`/`Parent` et à `Filter`. Après une mise à jour du paquet, vérifier `CanvasEngine.cs` (dérivé de `FilterFunction`), `CanvasLibrary.cs` et `Types.cs`, puis relancer le test de non-régression.

### Notes

- Le catalogue des contrôles type les propriétés `On…` en Boolean : les propriétés d'action sont reconnues à leur nom.
- En pa.yaml, `: ` est interdit dans un scalaire simple (`=UpdateContext({a: 1})`) : utiliser un bloc `|-` dont la première ligne commence par `=`.
