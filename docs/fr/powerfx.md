# Formules Power Fx : validation et exécution

Le moteur `engine/fx/` (.NET, interpréteur Power Fx open source) a deux usages :

- **validation** : le validateur `pa-formulas` vérifie les formules des canvas apps (`apps/<App>/Src/*.pa.yaml`, et les tests `apps/<App>/tests/*.yaml` : [tests.md](tests.md)) sans Studio : noms, colonnes des tables, types attendus par les propriétés, fonctions d'action ;
- **exécution** : `pp apps tests run` joue les tests Test Studio en local ([Exécution locale](#exécution-locale)).

```
pp validate                                   # tout le projet
pp validate apps/MonApp/Src/Accueil.pa.yaml   # un fichier (l'app entière est chargée)
```

```
apps/MonApp/Src/Accueil.pa.yaml:16:17: error: lblTitre.X : Le nom n'est pas valide. « lblInconnu » n'est pas reconnu. [pa-formulas/ErrInvalidName]
```

Prérequis : runtime .NET 10 ou plus récent. Le paquet livre le moteur compilé (`engine/fx/dist/`, produit par `npm run build:engine`, lancé automatiquement avant chaque pack) avec l'empreinte de ses sources. Si les sources ne correspondent plus (développement du toolkit), le moteur est recompilé au premier appel, avec un message, ce qui demande le SDK .NET 10 ; deux commandes lancées ensemble ne compilent qu'une fois (verrou `engine/fx/dist.lock`). `dotnet` est cherché dans `DOTNET_ROOT`, le PATH, `%LOCALAPPDATA%\Microsoft\dotnet` puis `~/.dotnet`. Un appel au moteur sans réponse est arrêté après 300 s (`PP_ENGINE_TIMEOUT`, en secondes). Sans runtime, ou si le moteur ne compile pas, le validateur émet une seule erreur (formules non vérifiées : pack et push bloqués), sans la répéter par app ; les autres validateurs s'exécutent normalement.

## Principe

Le moteur open source de Microsoft (`Microsoft.PowerFx.Core`) fournit le langage : parseur, système de types, fonctions génériques. Ce qui est propre aux canvas apps relève de Studio et n'est pas publié :

- contrôles et propriétés, `Self`, `Parent`, `ThisItem` ;
- fonctions canvas (`Navigate`, `Notify`, `SubmitForm`, `Choices`, `User`…) ;
- variables de contexte, collections, formules nommées ;
- sources Dataverse (noms d'affichage, choix) ;
- enums canvas (`ScreenTransition`, `DisplayMode`…).

`engine/fx/` ajoute cette couche au moteur. Ses règles sont alignées sur les diagnostics du compilateur de Studio, vérifiés par comparaison avec `compile_canvas` (voir [Maintenance](#maintenance)), y compris quand Studio est plus permissif que le moteur open source.

## Architecture

```
*.pa.yaml + app.msapr ──► pa-formulas (Node) ──JSON──► engine/fx (.NET) ──JSON──► diagnostics
                          modèle de l'app                typage

+ tests/*.yaml ──► pp apps tests run ──JSON──► engine/fx (.NET) ──JSON──► rapport par cas
                   modèle + suites              exécution
```

### Modèle de l'app (`validators/pa-formulas/model.mjs`)

Toute l'app est chargée, car une formule peut référencer les contrôles des autres écrans. Seuls les fichiers demandés sont signalés.

- **Éléments** (App, écrans, contrôles) : type, parent, écran, propriétés lisibles et leur type (catalogue `reference/controls/`), texte des formules.
- **Portée `ThisItem`** : galerie englobante (lignes de `Items`) ou formulaire englobant (lignes de `DataSource`) ; pour les `Items` d'une galerie, celle qui l'englobe.
- **Sources** (`app.msapr` → `References/DataSources.json`, écrit par Studio ; format : [canvas.md](canvas.md#format-corecanvas-datasourcesmjs)) :
  - tables Dataverse (`NativeCDSDataSourceInfo`) : colonnes des métadonnées embarquées, noms d'affichage de Studio (`NativeCDSDataSourceInfoNameMapping`), lookups (nom de navigation), relations 1-N, colonnes image et fichier ;
  - choix (`OptionSetInfo`) : nom dans les formules (« Statut (Projets pp) » ; choix global : son nom d'affichage), valeurs, choix Oui/Non ;
  - connecteurs d'action (`ServiceInfo`, Office 365 Users, connecteurs personnalisés…) : description WADL que Studio enregistre (`WadlMetadata`) ;
  - autres sources (connecteurs tabulaires, Excel…) et thèmes (`ModernThemes.json`) : noms connus, non typés.
- **Réponses simulées des connecteurs** : `tests/connectors/*.yaml` ([tests.md](tests.md#connecteurs-simulés)).
- **Enums** du catalogue des contrôles.

### Typage (`engine/fx/`, `Microsoft.PowerFx.Core` 1.8.1)

1. Symboles : contrôles et écrans (records de leurs propriétés), `App`, tables, signaux (`Location`, `Connection`, `Host`…), enums, fonctions canvas, opérations des connecteurs, fonctions utilisateur de `App.Formulas`.
2. Inférence, en passes successives jusqu'à stabilité :
   - `Set` → variables globales ;
   - `UpdateContext` et 3e argument de `Navigate` → variables de contexte de l'écran ;
   - `Collect`, `ClearCollect` → collections (union des colonnes) ;
   - `App.Formulas` → formules nommées ;
   - `Items`, `DataSource` → `ThisItem`, `Selected`, `SelectedItems`, `AllItems`, `LastSubmit`.
3. Vérification de chaque formule, avec le type attendu par la propriété.

Syntaxe en-US (virgule entre les arguments, comme les `.pa.yaml` exportés), messages dans la langue choisie (`PP_LANG`).

### Version du langage : Power Fx 1.0

Le moteur applique les règles de **Power Fx 1.0** (`Features.PowerFxV1`, `engine/fx/AppChecker.cs`) : typage plus strict, gestion des valeurs vides et conversions entre enregistrements et tables de la version stabilisée du langage. Les canvas apps, elles, tournent par défaut en mode compatibilité (règles antérieures) : Power Fx 1.0 est un réglage de l'app, l'indicateur `powerfxv1` de `AppPreviewFlagsMap`, sans libellé dans l'écran Paramètres de Studio (refusé dans `settings.yaml`, voir ci-dessous).

Le validateur suit l'indicateur de l'app (lu dans le `.msapr`) : en mode compatibilité, une comparaison de valeurs simples de types différents (`1 = "1"`, `true = 1`, date et texte, couleur et texte) est un avertissement, comme dans Studio ; en Power Fx 1.0, une erreur. Comparé à `compile_canvas` sur 34 formules sensibles (valeurs vides, conversions record/table, comparaisons) en mode compatibilité : mêmes résultats. Power Fx 1.0 n'est pas proposé par Studio (aucun réglage dans Paramètres → Mises à jour), et les deux apps de test passées en `powerfxv1` par le `.msapr` ne s'ouvraient plus correctement dans Studio : `settings.yaml` refuse donc `Flags.powerfxv1: true`, et les apps restent en mode compatibilité, celui que le validateur reproduit.

### Positions

Chaque ligne de formule est retrouvée dans la source YAML (scalaire simple ou bloc `|-`) : ligne et colonne pointent sur l'erreur.

### Fichiers

| Fichier | Rôle |
|---|---|
| `validators/pa-formulas/index.mjs` | Validateur : regroupement par app, appel du moteur, positions |
| `validators/pa-formulas/model.mjs` | Modèle de l'app (YAML, catalogue, `app.msapr`) |
| `validators/pa-formulas/test.mjs` | Test de non-régression |
| `engine/fx/index.mjs` | Recherche de dotnet, compilation si les sources ont changé (`engine/fx/dist`), appel (`checkApps`, `runTests`) |
| `engine/fx/AppChecker.cs` | Symboles, inférence, vérification, filtrage des erreurs ; types inférés repris par le runtime |
| `engine/fx/CanvasEngine.cs` | `Self`/`Parent`, `Filter` à plusieurs conditions (typage) |
| `engine/fx/CanvasLibrary.cs` | Fonctions canvas (signatures, appel confié à l'hôte `ICanvasHost`), enums canvas, signaux |
| `engine/fx/Connectors.cs` | WADL d'un connecteur → opérations typées (fonctions dans l'espace de noms du connecteur) |
| `engine/fx/ConnectorData.cs` | Réponses simulées (`tests/connectors`) : lecture, vérification d'après la WADL |
| `engine/fx/Types.cs` | Types du catalogue et colonnes Dataverse → types Power Fx |
| `engine/fx/Model.cs` | Format du JSON échangé : app, tests |
| `engine/fx/Runtime.cs` | Exécution : état, évaluation des formules, fonctions canvas à effets |
| `engine/fx/RuntimeControls.cs` | Exécution : contrôles de saisie et de sélection, galeries, formulaires |
| `engine/fx/RuntimeConnectors.cs` | Exécution : appel d'une opération, réponse simulée |
| `engine/fx/TestRunner.cs` | Déroulé des suites et cas, rapport |
| `engine/fx/I18n.cs` | Messages du moteur dans la langue choisie (catalogue `i18n/en.json`) |
| `engine/fx/runtime-test.mjs` | Test du runtime (app `engine/fx/fixtures/apps/Runtime`) |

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
- Record passé là où une table est attendue (`CountRows({a:1})`).
- Appel d'un connecteur absent de l'app.
- Connecteurs d'action, d'après leur WADL : opération inconnue, arguments obligatoires (dans l'ordre de la WADL), options du dernier argument record (champ inconnu ou de mauvais type), champ inconnu de la réponse, opération d'écriture (méthode autre que GET) hors propriété d'action.
- Réponses simulées (`tests/connectors/*.yaml`) : connecteur absent de l'app, opération ou paramètre inconnu, champ inconnu ou de mauvais type dans `Response` ([tests.md](tests.md#connecteurs-simulés)).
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
- `Errors(T)` : table de `Record` (ligne de `T`), `Column`, `Message`, `Error` (`ErrorKind`) ; `DataSourceInfo(T, DataSourceInfo.MaxLength, Colonne)` : colonne par son nom (syntaxe de Studio depuis 3.24042), type du résultat selon l'information.
- Comparaison de contrôles ou d'écrans (`App.ActiveScreen = Ecran1`, `lbl1 <> lbl2`) ; records littéraux refusés, comme dans Studio.
- `App.ActiveScreen` : propriétés d'un écran et `Name`.

### Non signalé

Une erreur qui touche un élément non modélisé n'est pas signalée, pour éviter les faux positifs :

- champ non typé (records et tables du catalogue sans structure) ;
- source non Dataverse (connecteur tabulaire, Excel…), opération de connecteur à corps binaire (`UpdateMyPhoto`), connecteur sans WADL ;
- composant d'une bibliothèque absente de `libraries/`, partie non typée d'un composant (voir Limites), contrôle hors catalogue ;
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
- Composants locaux et de bibliothèque (définitions lues dans `libraries/<Lib>/`) : propriétés Input/Output typées (Text, Number, Boolean, DateAndTime, Color, Currency, Image ; les autres non typées). Accès à l'app depuis un composant (`AccessAppScope`) non contrôlé.
- Composants PCF non typés.
- Sources hors Dataverse non typées.
- Une table n'est connue que si elle figure dans le `.msapr` de l'app. Ses colonnes sont celles enregistrées à l'ajout de la source ou au dernier rafraîchissement dans Studio.
- Délégation non analysée.

## Exécution locale

`pp apps tests run` ([tests.md](tests.md)) joue les tests Test Studio sur l'interpréteur Power Fx (`Microsoft.PowerFx.Interpreter`), à partir des sources de l'app. Pas de publication, de navigateur ni de réseau. `Runtime.cs` fournit ce que Studio ajoute au moteur pour exécuter : l'état de l'app, les contrôles, les fonctions canvas.

### Entrée et sortie

`validators/pa-formulas/model.mjs` construit le modèle de l'app avec `AppModel.load(dossier, { runtime: true })` : en plus de la validation, les formules par défaut du catalogue (`Defaults`, propriétés sans formule) et l'ordre des écrans de `_EditorState.pa.yaml` (`Screens`). Un `pa.yaml` invalide arrête l'exécution (fichier et ligne), au lieu d'être ignoré comme en validation. `runTests({ app, properties, suites, data })` (data : `testData` de `core/canvas-test-data.mjs`) envoie le tout au moteur (`{ tests }` sur stdin, format dans `Model.cs`) et reçoit `{ suites }` : par cas, `status` (`passed`, `failed`, `skipped`), l'étape fautive, le message, les `Trace` et les `Notify` ; par suite, `error` si `OnTestSuiteComplete` est en erreur (sortie en code 1). Une erreur de `OnTestCaseComplete` fait échouer le cas.

### Principe

- **Types** : ceux de `AppChecker` (`InferTypes` : variables, collections, contexte des écrans, formules nommées, `Items`), avec les mêmes règles que la validation.
- **Moteur** : `Engine` standard, pas `CanvasEngine` (son `Filter` multi-conditions ne fait que du typage). Les fonctions canvas sont des `IFunctionInvoker` qui appellent le service `ICanvasHost` du `RuntimeConfig` (`Runtime`), `Trace` passe par `ITracer`.
- **Réécriture** avant liaison : `Self` et `Parent` deviennent le nom du contrôle, la cible de `SetProperty(Ctrl.Prop, v)` un texte, `Set(v, x)` un `__Set("v", x)` (fonction du runtime : record complété aux champs du type de la variable, union de ses `Set` comme dans Studio, champs absents vides), `Filter(T, c1, c2)` un `Filter(T, (c1) && (c2))`.
- **Évaluation** : formule liée une fois (clé : écran, élément, mode, type attendu, locaux, texte), évaluateur mis en cache, profondeur limitée à 64. Les formules nommées de `App.Formulas` sont recalculées avant chaque évaluation de premier niveau. Messages d'erreur dans la langue choisie.
- **État** (`Reset` à chaque cas) : variables, collections, tables en mémoire avec les données de test ([tests.md](tests.md#données-de-test), `core/canvas-test-data.mjs` puis `RuntimeData.cs` : lignes typées ; lookups et relations lus dans l'état courant de la table liée, ramenés au type demandé champ par champ) ; contexte de chaque écran ; valeurs saisies (`SetProperty`, par contrôle, propriété et ligne de galerie) ; sélections de galeries ; état des formulaires.
- **Contrôles** : chaque contrôle, écran et `App` est un `RecordValue` dont les champs sont évalués à chaque lecture (pas de recalcul en avance : inutile sans rendu). Ordre de résolution d'une propriété : calculée (galerie, formulaire, liste) → valeur saisie → formule → entrée qui l'initialise → défaut du catalogue → vide. Valeur convertie vers le type de la propriété, comme Studio (`Text: =unNombre` → texte).
- **Locaux** d'une formule : `ThisItem` (ligne de galerie, enregistrement de formulaire), `TestCaseResult` et `TestSuiteResult`, liés comme table de symboles propre à la formule.

### Pris en charge

- **Saisie** : `SetProperty`, puis `OnChange` (`OnCheck` / `OnUncheck` pour un booléen). La sortie d'un contrôle (`TextInput.Text`, `Toggle.Value`, `Checkbox.Checked`, `DatePicker.SelectedDate`…, classiques et modernes ; table `Inputs`) vaut la valeur saisie, sinon son entrée (`Default`, `DefaultDate`). `Reset` efface la saisie.
- **Listes** (`DropDown`, `ComboBox`, `Radio`, `ListBox`, modernes, `TabList` ; table `Selections`) : `Selected` et `SelectedItems` d'après `Items` et l'entrée par défaut (`Default`, `DefaultSelectedItems`), première ligne pour une liste déroulante ; `SetProperty(dd.Selected, {…})`.
- **Galeries** : `ThisItem` (avec `IsSelected` si la formule s'en sert), `Selected` (choisie, sinon `Default`, sinon première ligne), `AllItems`, `AllItemsCount`. `Select(galerie, ligne, contrôle?)` sélectionne la ligne et joue le `OnSelect` du contrôle dans cette ligne. Un contrôle lu hors de sa ligne vaut celui de la ligne sélectionnée. Galeries imbriquées : les `Items` de l'intérieure voient le `ThisItem` de l'extérieure (typage vérifié par `compile_canvas`), et sélection et saisies de l'intérieure sont propres à chaque ligne extérieure.
- **Composants** (`RuntimeComponents.cs`) : une formule de la définition s'évalue pour l'instance en cours, que le nom de la définition (`cmpX.Prop`) désigne. Entrée : formule de l'instance, sinon `Default` de la définition. Sortie, `OutputFunction` et `Action` : corps dans la définition. `InputFunction` et `Event` : corps sur l'instance, sinon `Default`. Paramètres en portée, saisies des contrôles internes propres à chaque instance. `Reset(instance)` efface ces saisies et joue `OnReset`. Instances indépendantes (sortie calculée d'après l'entrée de son instance, vérifié dans Power Apps). Composant de bibliothèque : exécuté comme un composant local, d'après les sources de `libraries/<Lib>/Src/Components/` (une modification non publiée y est donc prise en compte) ; bibliothèque absente du projet : instance opaque.
- **`App.ActiveScreen`** : écran courant (`Name` : son nom) ; une comparaison de contrôles ou d'écrans est réécrite sur leurs noms.
- **Timers** (`RuntimeTimers.cs`), sur une horloge virtuelle en ms : le temps n'avance qu'après chaque étape de test, jusqu'à la prochaine échéance des timers de l'écran courant. Un timer démarre (`OnTimerStart`) quand son écran s'affiche avec `AutoStart` ou `Start` vrai, ou quand `Start` passe à vrai ; son échéance est son démarrage plus `Duration`. À l'échéance : `OnTimerEnd`, puis redémarrage s'il est en `Repeat`. `Value` : temps écoulé depuis le démarrage, relevé à chaque avancée du temps ; gardée à la fin d'un cycle (`Duration`), et vue par `OnTimerStart` au redémarrage suivant (0 au premier). `Start` à faux fige `Value`, et le démarrage suivant reprend là où le timer s'était arrêté. `Reset` l'arrête et remet `Value` à 0. Comportements vérifiés dans Power Apps. Timers des autres écrans en pause.
- **Tables Dataverse** : une ligne est retrouvée par sa clé primaire (`Patch`, `Remove`, `SubmitForm`), sinon par ses champs de valeur simple ; clé générée à l'ajout. `Patch` d'un enregistrement sans clé (`Patch(T, Defaults(T), {…})`) : ajout de la ligne. `Patch` d'une ligne introuvable (supprimée, clé inventée, enregistrement sans clé qui ne correspond à aucune ligne) : ajout sans erreur, avec la clé de l'enregistrement s'il en a une (upsert de Dataverse, vérifié dans Power Apps) ; dans une collection, ajout des seuls changements (vérifié dans Power Apps). `Remove` d'une ligne introuvable : erreur `ErrorKind.NotFound`, message de Studio (« Erreur réseau lors de l'utilisation de la fonction Remove : L'enregistrement spécifié est introuvable. Réponse du serveur : [T] Entity '…' With Id = … Does Not Exist », nom logique de l'entité). Écriture (`Patch`, `Collect`) d'un texte plus long que la longueur maximale de la colonne rejetée, comme par Dataverse (`ErrorKind.ConstraintViolated`).
- **Formulaires** : `ThisItem` des cartes (`Item`, vide en mode New), `Mode`, `Updates` (`Update` de chaque carte, par `DataField`), `Unsaved`, `LastSubmit`, `Error`, `ErrorKind`. Validation : une carte est invalide si elle est `Required` et que son `Update` est vide ; les contraintes de la colonne ne rendent pas la carte invalide : dans Studio, le champ de saisie tronque un texte trop long ; dans le runtime, un texte plus long que la longueur maximale, saisi par `SetProperty`, est rejeté au `SubmitForm` (`OnFailure`, `ErrorKind.Sync` ; non vérifié dans Studio) ; `Valid` du formulaire si toutes ses cartes le sont. `SubmitForm` : formulaire invalide, rien n'est écrit, `Error` et `ErrorKind.Validation` renseignés, puis `OnFailure` (vérifié dans Power Apps) ; sinon `Patch` en mode Edit, `Collect` en mode New, puis `OnSuccess` ou `OnFailure` (`ErrorKind.Sync`) ; le formulaire passe en Edit sur l'enregistrement soumis. Sans effet en mode View. `NewForm`, `EditForm`, `ViewForm`, `ResetForm`.
- **Fonctions canvas** : `Set`, `UpdateContext`, `Navigate` (contexte, `OnHidden` / `OnVisible`), `Back`, `Select`, `Reset`, `Notify`, `Assert`, `SetProperty`, `Trace`, `Collect`, `ClearCollect`, `Patch`, `Remove`, `Filter`…. Dans `RuntimeFunctions.cs` :
  - `User()` et `Param(nom)` : d'après `tests/_runtime.yaml` ([tests.md](tests.md#réglages)), utilisateur fictif par défaut ;
  - `Launch` : noté dans le rapport (`launches` du cas) ;
  - `SaveData`, `LoadData` (lignes ajoutées à la collection ; erreur si rien n'est enregistré sous ce nom, sauf 3e argument vrai), `ClearData` : stockage en mémoire, vidé à chaque cas ;
  - `Errors(source, record?)` : erreurs de la dernière écriture en échec sur une table Dataverse (`Patch`, `Collect` réécrits en `__Track("T", …)`, fonction non stricte qui reçoit l'erreur, ou `SubmitForm`) : `Message`, `Error`, `Column` (nom logique de la colonne rejetée) ; table vide après une écriture réussie, et toujours sur une collection. Le `Remove` d'une ligne introuvable n'y figure pas : son erreur revient seulement à l'appelant. `Revert` les efface. Comportements vérifiés dans Power Apps ;
  - `Choices(Table.Colonne)` : valeurs du choix (réécrit en `ShowColumns`, `Table.Colonne` étant refusé par le moteur) ;
  - `Defaults(T)` : record de la forme de `T`, avec la valeur par défaut de la colonne d'après le `.msapr` (`DefaultValue` d'un booléen ou d'un Oui/Non, `DefaultFormValue` d'un choix ; non vérifié dans Studio), vide sinon ; clé générée à l'ajout ;
  - `DataSourceInfo(T, info, Colonne)` : `DisplayName`, `Required`, `MaxLength`, `MinValue`, `MaxValue` d'après les métadonnées du `.msapr` ; permissions toujours vraies.

- **Connecteurs d'action** (`RuntimeConnectors.cs`) : réponses simulées de `tests/connectors` ([tests.md](tests.md#connecteurs-simulés)). Réponse lue d'après le type de l'opération (record, table, tableau de valeurs en table à une colonne `Value`, objet non typé) : champs absents vides. Opération sans réponse : `true`. Appel non simulé ou cas `Error` : erreur `ErrorKind.Network` avec son message.

  Sans effet : `Copy`, `Download`, `Print`, `Exit`, `SetFocus`, `RequestHide`, `Concurrent`. Les autres fonctions canvas donnent une erreur « non pris en charge par le runtime ».

### Limites de l'exécution

- Composants d'une bibliothèque absente de `libraries/`, connecteurs tabulaires, appels réels des connecteurs, Dataverse en direct.
- Contraintes de Dataverse : seule la longueur maximale d'un texte est vérifiée à l'écriture (pas `Required`, `MinValue`, `MaxValue`). `Message` d'une erreur d'écriture propre au runtime, pas celui du serveur.
- Recalcul à la lecture : pas de notification de changement (nécessaire pour un rendu : `RecalcEngine`).
- Une formule qui dépend d'un élément non géré fait échouer le cas avec son erreur.

## Maintenance

### Test de non-régression

```
node validators/pa-formulas/test.mjs [-v]
```

App de test : `validators/pa-formulas/fixtures/apps/Test`. Chaque ligne marquée `attendu` (commentaire `#` en YAML, `//` en Power Fx) doit porter au moins une erreur, les autres aucune. Le `.msapr` est celui d'une app réelle avec trois tables Dataverse (`Projets pp`, `Tâches pp`, `Contacts`). Les dossiers `fixtures` sont exclus de `pp validate`.

Runtime : `node engine/fx/runtime-test.mjs`, sur l'app `engine/fx/fixtures/apps/Runtime` (sources et `tests/*.yaml`, sans `.msapr` : tables en collections ; bibliothèque : `engine/fx/fixtures/libraries/lib_LibTest`). Les cas dont le nom se termine par `(échec)` doivent échouer, les autres réussir. Connecteurs : app `engine/fx/fixtures/apps/Connecteurs` (Office 365 Users, `tests/connectors`) ; validation : `node scripts/pa-formulas-connectors-test.mjs`.

### Vérification contre Studio

Toute règle ajoutée se vérifie avec `compile_canvas` (MCP `canvas-authoring`, app ouverte dans Studio avec coédition) :

1. écrire les formules de test dans un dossier `apps/<Nom>/Src` (`App.pa.yaml` et écrans), avec le `.msapr` de l'app à côté ;
2. lancer `compile_canvas` sur `Src` et `pa-formulas` sur les mêmes fichiers ;
3. comparer les erreurs, propriété par propriété.

`compile_canvas` écrit dans la session de coédition, même en cas d'erreur : n'utiliser qu'une app de test.

### Montée de version du moteur

`Krafs.Publicizer` donne accès, à la compilation, aux membres internes de `Microsoft.PowerFx.Core` (`TexlFunction`, `DType`, binder, `InMemoryTableValue`), nécessaires aux fonctions canvas, à `Self`/`Parent`, à `Filter` et aux tables du runtime, et de `Microsoft.PowerFx.Interpreter` (`LambdaFormulaValue`, pour `DataSourceInfo`). Les DLL restent celles de NuGet (licence MIT), mais ces membres ne sont pas une API stable. Après une mise à jour du paquet, vérifier `CanvasEngine.cs` (dérivé de `FilterFunction`), `CanvasLibrary.cs`, `Types.cs`, `RuntimeData.cs` (`KeyedTable`) et `RuntimeFunctions.cs`, puis relancer d'abord le test de fumée (`engine/fx/smoke-test.mjs`, canari rapide du typage et du runtime), et les tests de non-régression (`validators/pa-formulas/test.mjs`, `engine/fx/runtime-test.mjs`) — le tout via `npm test`.

### Notes

- Le catalogue des contrôles type les propriétés `On…` en Boolean : les propriétés d'action sont reconnues à leur nom.
- En pa.yaml, `: ` est interdit dans un scalaire simple (`=UpdateContext({a: 1})`) : utiliser un bloc `|-` dont la première ligne commence par `=`.
