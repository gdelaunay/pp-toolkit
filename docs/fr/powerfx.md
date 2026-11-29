# Formules Power Fx : validation et exécution

Le moteur `engine/fx/` (.NET) a deux usages :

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

La sémantique canvas — modèle d'app, typage, fonctions, exécution — vit dans la bibliothèque [Pp.Canvas](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas) (NuGet Forgejo, `engine/fx/nuget.config`), construite sur le fork Power Fx `Pp.PowerFx` (`InternalsVisibleTo` ouvert à `PpFx`, pas de Publicizer). Le toolkit est un **hôte** de la lib : il ne calcule rien lui-même. Ce qui reste dans `engine/fx/` est la politique de rapport et l'interface :

- **`AppChecker.cs`** : ce qui est erreur, sévérité, règle — filtres de bruit (cascades, tolérances relevées dans Studio), règles propres (`Reset`, `SetProperty`, fonctions de test), positions relatives aux formules ;
- **`FormulaColumnChecker.cs`** : colonnes formule Dataverse, qui ne portent pas sur une app ;
- **`Program.cs` + `index.mjs`** : hôte JSON (stdin/stdout), recherche du runtime .NET, compilation du `dist`.

La lib ajoute au moteur open source tout ce que Studio ne publie pas : contrôles et propriétés, `Self`/`Parent`/`ThisItem`, fonctions canvas, variables de contexte, collections, formules nommées, sources Dataverse, enums, WADL des connecteurs. Sa documentation : [modules Pp.Canvas](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas/src/branch/main/docs/fr/README.md) — [chargement](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas/src/branch/main/docs/fr/loading.md), [typage](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas/src/branch/main/docs/fr/typing.md), [runtime](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas/src/branch/main/docs/fr/runtime.md). Les règles de vérification du toolkit sont alignées sur les diagnostics du compilateur de Studio ([Maintenance](#maintenance)), y compris quand Studio est plus permissif que le moteur open source.

## Architecture

```
apps/<App>/ ──► pa-formulas (Node) ──{ dir, rules }──► engine/fx (.NET) ──► diagnostics
                scan des positions        │              AppLoader + AppTypes (lib)
                (Src/*.pa.yaml, tests)    │              + politique de rapport (AppChecker)
                                          └── offsets relatifs au texte de la formule, traduits en lignes par le scan
```

- **La lib charge l'app depuis son dossier** (`AppLoader.Load` : `Src/*.pa.yaml`, `.msapr`, `libraries/`) : éléments et propriétés typées d'après le catalogue embarqué, sources de données, connecteurs et leurs WADL, réponses simulées, enums. Le toolkit ne construit plus de modèle.
- **`validators/pa-formulas/model.mjs` scanne les positions** : chaque formule relevée dans les fichiers sources (scalaire simple ou bloc `|-`) devient une règle `{ id, screen, owner, property }` — l'id est opaque pour le moteur, qui renvoie ses diagnostics en offsets relatifs au texte ; le scan les traduit en `fichier:ligne:colonne`. Les formules des tests (`tests/*.yaml`, `_app.yaml`) portent leur texte : elles vivent hors du modèle de l'app, typées comme scripts dans sa portée.
- **Typage et inférence** (`AppTypes`, lib) : symboles de l'app, variables (`Set`), contexte (`UpdateContext`, `Navigate`), collections (`Collect`), formules nommées et lignes des galeries et formulaires, en passes successives. L'hôte lie chaque formule à ses symboles finaux (`Bind`) puis applique ses propres règles de rapport.

### Version du langage : Power Fx 1.0

La lib applique les règles de **Power Fx 1.0** (`Features.PowerFxV1`). Les canvas apps tournent par défaut en mode compatibilité : Power Fx 1.0 est un réglage de l'app, l'indicateur `powerfxv1` de `AppPreviewFlagsMap` (refusé dans `settings.yaml`, non proposé par Studio). Le scan lit l'indicateur du `.msapr` et le transmet au moteur : en mode compatibilité, une comparaison de valeurs simples de types différents (`1 = "1"`, `true = 1`, date et texte, couleur et texte) est un avertissement, comme dans Studio ; en Power Fx 1.0, une erreur.

## Règles

### Erreurs signalées

- Nom inconnu : contrôle, écran, variable, colonne, valeur d'enum ou de choix.
- Colonne de la ligne sans `ThisItem.` dans une galerie (`Titre` au lieu de `ThisItem.Titre`).
- Type incompatible avec la propriété : texte dans Color, table dans Number, record dans Text… Le type attendu est appliqué pour les six types scalaires du catalogue (Text, Number, Boolean, Color, DateTime, Date) ; les enums, images, records et tables se contraignent à l'évaluation, comme dans Studio.
- Fonction d'action (`Navigate`, `Set`, `Patch`…) hors d'une propriété d'action (`On…`).
- Variable affectée par `Set` avec des types incompatibles (nombre puis texte).
- `Collect` de types incompatibles dans une même collection.
- `Patch` : colonne inexistante, valeur du mauvais type (texte dans une colonne Devise ou un choix).
- Premier argument non contrôle et non écran pour `Navigate`, `Reset`, `SetFocus`, `Select` et les fonctions de formulaire ; transition numérique ou booléenne dans `Navigate`.
- Arguments des fonctions canvas : contrôle, record, table ou valeur simple attendus selon la position (`Notify(lblX)`, `UpdateContext("x")`, `Defaults(5)`, `SaveData("x", "n")`).
- `Reset` d'un contrôle non réinitialisable (bouton, label, icône, image, formulaire, conteneur…). Contrôles acceptés relevés par `compile_canvas` sur les 113 contrôles du catalogue (`AppChecker.ResettableControls`) ; composants et contrôles hors catalogue non signalés.
- Composants locaux (`ComponentDefinitions`) : propriété inconnue d'une instance ou de la définition (`carte1.Inexistant`, `cmpCarte.Inconnu`), type des propriétés Input/Output (`DataType`). Fonctions (`OutputFunction`, `InputFunction`, `Action`, `Event`) : nombre d'arguments (tous obligatoires, même avec `Default`), type des arguments (conversions de Studio : Text et Boolean acceptés pour Number, record refusé), type de retour, corps vérifié avec ses paramètres en portée (dans la définition pour `OutputFunction` et `Action`, sur l'instance pour `InputFunction` et `Event`). Action et événement : appel réservé aux propriétés d'action. Fonction d'entrée et événement : appelables seulement depuis le composant (`cmpCarte.Calculer(1)`), action seulement depuis l'app (`carte1.Enregistrer("a")`) ; ailleurs, fonction inconnue (Studio : « accessible uniquement à partir d'un composant »). Comparé à `compile_canvas` : mêmes erreurs ; Studio signale une erreur du corps sur la définition et sur chaque instance, nous une fois.
- Accès à un champ d'un lookup vers une table absente de l'app (`Client` → account) ou polymorphe (`Owner`).
- Colonne inconnue au bout d'une chaîne de lookups et de relations (`ThisItem.Projet.Client.Inconnu`).
- Relation 1-N employée comme valeur simple (table dans une propriété Text).
- Record passé là où une table est attendue (`CountRows({a:1})`).
- Appel d'un connecteur absent de l'app.
- Connecteurs d'action, d'après leur WADL : opération inconnue, arguments obligatoires (dans l'ordre de la WADL), options du dernier argument record (champ inconnu ou de mauvais type), champ inconnu de la réponse, opération d'écriture hors propriété d'action.
- Réponses simulées (`tests/connectors/*.yaml`) : refus en bloc de l'app, message listant chaque entrée invalide — connecteur absent de l'app, opération ou paramètre inconnu, champ inconnu ou de mauvais type dans `Response` ([tests.md](tests.md#connecteurs-simulés)).
- Erreurs dans les formules nommées de `App.Formulas`.
- Fonctions utilisateur : appel avec de mauvais arguments, erreur dans le corps (paramètres en portée), corps incompatible avec le type de retour. Fonctions impératives (`Nom(): Void = { … }`) vérifiées comme des propriétés d'action.
- Types utilisateur (`Personne := Type({Nom: Text})`) : champ inconnu, record incompatible.

### Accepté, comme dans Studio

- Coercitions : texte, booléen ou date dans une propriété Number, nombre dans Text, choix dans Text.
- Valeur d'un autre enum dans une propriété d'enum (`Align: =DisplayMode.Edit`).
- `Set` successifs d'une variable avec des records aux champs différents (union des champs).
- Colonnes supplémentaires dans `Collect`.
- `Filter` avec plusieurs conditions ; colonnes de la table en portée dans `RemoveIf` et `UpdateIf`.
- `Patch(T, ThisItem, …)` dans une galerie, et `Patch(T, galerie.Selected, …)` : la ligne porte `IsSelected` et les colonnes du gabarit, absentes de la table.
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
- source non Dataverse (connecteur tabulaire, Excel…), connecteur sans WADL ;
- composant d'une bibliothèque absente de `libraries/`, partie non typée d'un composant (voir Limites), contrôle hors catalogue ;
- variable dont le type n'a pas pu être inféré ;
- ligne de galerie dont `Items` n'a pas pu être typé.

Sont aussi retirés : les avertissements du moteur, les erreurs en cascade d'une autre erreur, et « arguments non valides » lorsque l'erreur de l'argument est signalée. Les formules absorbées par la modélisation de la lib (colonnes `Series1…9` des graphiques, `Order` des colonnes de tables de données) ne sont pas signalées séparément : leur forme modélisée l'est.

### Différences avec Studio

- Conflit de `Set` : Studio signale le premier `Set`, ce validateur le `Set` qui contredit le type inféré.
- `Patch` avec plusieurs colonnes erronées : seule la première est signalée.
- La colonne d'une erreur peut différer de celle de Studio ; la formule est la même.

## Limites

- Arguments des fonctions canvas : nature vérifiée (contrôle, record, table, valeur simple), pas le type précis. `GroupBy` et `Ungroup` non typés.
- Composants locaux et de bibliothèque (définitions lues dans `libraries/<Lib>/`) : propriétés Input/Output typées (Text, Number, Boolean, DateAndTime, Color, Currency, Image ; les autres non typées). Accès à l'app depuis un composant (`AccessAppScope`) non contrôlé.
- Composants PCF non typés.
- Sources hors Dataverse non typées.
- Une table n'est connue que si elle figure dans le `.msapr` de l'app. Ses colonnes sont celles enregistrées à l'ajout de la source ou au dernier rafraîchissement dans Studio.
- Délégation non analysée.

## Exécution locale

`pp apps tests run` ([tests.md](tests.md)) joue les tests Test Studio sur le runtime de la lib (`PpCanvas.Execution.Runtime`), à partir des sources de l'app, sans publication, navigateur ni réseau : hôte **headless** — pas de connecteurs réels, données de test en mémoire (`tests/data`), évaluation à la demande, sans boucle de recalcul. `RunContext.Empty` suffit : dès qu'une capacité d'hôte manque (réseau, médias, timers réels), c'est le périmètre du runtime complet, celui de [pp-runtimes](https://forgejo.gdelaunay.fr/gdelaunay/pp-runtimes).

Le comportement exécuté (saisie, listes, galeries, composants, timers, formulaires, tables Dataverse, fonctions canvas, connecteurs simulés) est celui de la lib, documenté dans [runtime.md](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas/src/branch/main/docs/fr/runtime.md), [controls.md](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas/src/branch/main/docs/fr/controls.md) et [tables.md](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas/src/branch/main/docs/fr/tables.md). Côté toolkit, l'hôte JSON `{ tests: { dir } }` confie à la lib le chargement de l'app, des suites (`TestLoader`), des données et des réponses simulées ; il sérialise les rapports (`{ suites }` : par cas `status` — `passed`, `failed`, `skipped` —, l'étape fautive, le message, les `Trace`, `Notify` et `Launch` ; par suite, `error` si `OnTestSuiteComplete` est en erreur, sortie en code 1). Une erreur de `OnTestCaseComplete` fait échouer le cas. Les réglages `User()` et `Param(nom)` se lisent dans `tests/_runtime.yaml` ([tests.md](tests.md#réglages)).

### Limites de l'exécution

- Connecteurs tabulaires, appels réels des connecteurs, Dataverse en direct : hors du périmètre headless.
- Contraintes de Dataverse : voir la doc de la lib ; les erreurs d'écriture sont celles du store mémoire, pas du serveur.
- Une formule qui dépend d'un élément non géré fait échouer le cas avec son erreur.

## Fichiers

| Fichier | Rôle |
|---|---|
| `validators/pa-formulas/index.mjs` | Validateur : regroupement par app, appel du moteur, positions |
| `validators/pa-formulas/model.mjs` | Scan des positions : une règle par formule (`Rules`) |
| `validators/pa-formulas/test.mjs` | Test de non-régression (app `Test`, politique de rapport) |
| `engine/fx/index.mjs` | Recherche de dotnet, compilation si les sources ont changé (`engine/fx/dist`), appel (`checkApps`, `checkFormulaColumns`, `runTests`), résolveur du catalogue (`catalogPath`) |
| `engine/fx/nuget.config` | Feed NuGet Forgejo : `Pp.Canvas`, fork `Pp.PowerFx` |
| `engine/fx/AppChecker.cs` | Politique de rapport : filtres de bruit, règles propres, sévérités |
| `engine/fx/FormulaColumnChecker.cs` | Colonnes formule Dataverse (`tables/*.yaml`, [data.md](data.md)) |
| `engine/fx/Program.cs` | Hôte JSON : `{ dir, rules }`, `{ apps }`, `{ formulaColumns }`, `{ tests }` |
| `engine/fx/Model.cs` | Format du JSON échangé : règles, diagnostics, colonnes formule |
| `engine/fx/I18n.cs` | Messages du toolkit dans la langue choisie (catalogue `i18n/en.json`) |
| `engine/fx/smoke-test.mjs` | Canari du moteur (app minimale posée en temporaire) |
| `engine/fx/runtime-test.mjs` | Exécution des suites sur trois apps du corpus de la lib |
| `core/fixtures.mjs` | Corpus `Pp.Canvas.Fixtures` : téléchargement du paquet épinglé, cache atomique (`fixturesDir`) |
| `scripts/sync-catalog.mjs` | Recopie `app-screen.json` depuis le paquet épinglé (après un bump) |
| `scripts/catalog-sync-test.mjs` | Garde-fou : copie `app-screen` conforme, `controls.json` présent dans dist/, 118 contrôles |

## Maintenance

### Test de non-régression

```
node validators/pa-formulas/test.mjs [-v]
```

App de test : `validators/pa-formulas/fixtures/apps/Test`. Chaque ligne marquée `attendu` (commentaire `#` en YAML, `//` en Power Fx) doit porter au moins une erreur, les autres aucune. Le `.msapr` est celui d'une app réelle avec trois tables Dataverse (`Projets pp`, `Tâches pp`, `Contacts`). Les dossiers `fixtures` sont exclus de `pp validate`.

Corpus de la lib : les fixtures ne sont plus dupliquées ici — le paquet de contenu `Pp.Canvas.Fixtures` (même version que `Pp.Canvas`) est téléchargé du feed et décompressé dans un cache (`core/fixtures.mjs`, `PP_FIXTURES_CACHE`). `node engine/fx/runtime-test.mjs` joue les suites de trois apps du corpus (`Runtime`, `Donnees`, `Connecteurs`) : les cas dont le nom se termine par `(échec)` doivent échouer, les autres réussir. `node scripts/pa-formulas-connectors-test.mjs` vérifie les connecteurs d'action sur l'app `Connecteurs`. `node validators/pa-yaml-schema/test.mjs` verrouille le schéma pa.yaml sur le corpus entier (deux écarts nommés des fixtures de la lib, verrouillés). Un cas de formule découvert côté toolkit s'ajoute au corpus de la lib, pas ici.

### Vérification contre Studio

Toute règle ajoutée se vérifie avec `compile_canvas` (MCP `canvas-authoring`, app ouverte dans Studio avec coédition) :

1. écrire les formules de test dans un dossier `apps/<Nom>/Src` (`App.pa.yaml` et écrans), avec le `.msapr` de l'app à côté ;
2. lancer `compile_canvas` sur `Src` et `pa-formulas` sur les mêmes fichiers ;
3. comparer les erreurs, propriété par propriété.

`compile_canvas` écrit dans la session de coédition, même en cas d'erreur : n'utiliser qu'une app de test. Les relevés de comportement de la lib (doc `support.md`) tiennent lieu de référence quand Studio n'est pas joignable.

### Montée de version du moteur

Le toolkit référence deux paquets du feed Forgejo : `Pp.Canvas` et, par son intermédiaire, le fork `Pp.PowerFx` dont les internes sont ouverts à `PpFx` par `InternalsVisibleTo` (plus de `Krafs.Publicizer` : les accords de forkage vivent dans le fork, versionnés). Les versions sont épinglées dans `engine/fx/PpFx.csproj`, `dotnet publish` les embarque dans `engine/fx/dist`. Après une montée de version : relancer `npm test` — `engine/fx/smoke-test.mjs` est le canari rapide du typage (il échoue bruyamment si la lib ne répond plus comme attendu), puis les tests de non-régression (`validators/pa-formulas/test.mjs`, `engine/fx/runtime-test.mjs`, `scripts/pa-formulas-connectors-test.mjs`).

### Notes

- Depuis la bascule, `pa-controls` et `pa-qa` lisent `engine/fx/dist/reference/controls.json` : ils dépendent du paquet (livré dans le npm ; dans un clone, de `dist/` — compilé à la demande, SDK requis, sinon erreur explicite). Ce n'est plus un fichier versionné qui tombe sous la main.
- Le catalogue des contrôles, la lib le porte : `controls.json` est livré par le paquet en contentFiles et copié dans `engine/fx/dist/` à la compilation — les validateurs Node (`pa-controls`, `pa-qa`) le lisent là (`catalogPath`), sans lire l'assembly. `app-screen.json`, embarqué sans voie fichier, reste une copie `reference/controls/` synchronisée. `scripts/catalog-sync-test.mjs` (dans `npm test`) vérifie les deux ; après une montée de version : `node scripts/sync-catalog.mjs`.
- En pa.yaml, `: ` est interdit dans un scalaire simple (`=UpdateContext({a: 1})`) : utiliser un bloc `|-` dont la première ligne commence par `=`.
