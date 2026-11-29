# Tests Test Studio

Les tests d'interface d'une canvas app s'écrivent en YAML dans le toolkit, puis sont injectés dans l'app sous forme de tests [Test Studio](https://learn.microsoft.com/power-apps/maker/canvas-apps/test-studio), jouables depuis Power Apps Studio ou un navigateur (play link). Test Engine (`pac test run`) est déprécié depuis avril 2026 et n'est pas utilisé.

pa.yaml v3.0 interdit `AppTest`, `TestCase` et `TestSuite` : les tests ne peuvent vivre que dans le `.msapr` (`msapp/AppTests/<id>.json`). Le toolkit les déclare donc dans des fichiers YAML propres, à côté des sources :

```
apps/<App>/
  tests/
    _app.yaml        propriétés globales des tests (facultatif)
    <suite>.yaml     une suite de tests par fichier
```

## Format

Une suite par fichier, d'après la hiérarchie de Test Studio : suite → cas → étapes (une formule Power Fx par étape). Noms repris de la doc Microsoft ([Working with Test Studio](https://learn.microsoft.com/power-apps/maker/canvas-apps/working-with-test-studio)) :

```yaml
# apps/<App>/tests/envoi-de-kudos.yaml
Id: e89e005b-ba17-4de2-9088-679b2e189bc7   # GUID de la suite (play link) ; voir « Identifiants »
Suite: Envoi de kudos
Description: Vérifier la création d'un kudo   # facultatif
Cases:
  - Id: 71e1434a-17d8-4e2a-863e-ab613d93c381
    Name: Créer un kudo
    Description: Depuis l'écran d'accueil     # facultatif
    Steps:
      - Description: Destinataire              # facultative
        Formula: SetProperty(txtDest.Text, "x@y.fr")
      - Select(btnEnvoyer)                     # une étape peut être une formule seule
      - Assert(CountRows(Kudos) = avant + 1, "un kudo créé")
```

Schéma : [reference/schemas/app-tests.schema.yaml](../../reference/schemas/app-tests.schema.yaml) (associé aux fichiers dans Zed).

Propriétés globales, dans `_app.yaml` (noms affichés dans Studio ; toutes facultatives) :

```yaml
# apps/<App>/tests/_app.yaml
OnTestCaseStart: Navigate(Accueil); Set(avant, CountRows(Kudos))
OnTestCaseComplete: Trace("case done")
OnTestSuiteComplete: Trace("suite done")
```

Fonctions propres aux tests (doc : [Assert](https://learn.microsoft.com/power-platform/power-fx/reference/function-assert), [SetProperty](https://learn.microsoft.com/power-platform/power-fx/reference/function-setproperty), [Trace](https://learn.microsoft.com/power-platform/power-fx/reference/function-trace)) : `Assert(expr, msg?)`, `SetProperty(Ctrl.Prop, valeur)` (couples contrôle/propriété imposés par Studio), `Select`, `Trace`. Résultats : `TestCaseResult` dans `OnTestCaseComplete` seulement, `TestSuiteResult` dans `OnTestSuiteComplete` seulement ; `TestCaseInfo`, décrit par la doc pour `OnTestCaseStart`, n'est reconnu nulle part par Studio (ni dans les étapes). En YAML, une formule qui contient `: ` ou commence par `{` doit être écrite en bloc `|-` (ou entre guillemets). Formules en Power Fx « invariant » : séparateur d'arguments anglo-saxon (virgule), comme dans les `.pa.yaml` — Studio traduit selon la locale à l'affichage.

## Commandes

| Commande | Effet |
|---|---|
| `pp apps tests pull <App>` | extrait les tests du `.msapr` dans `apps/<App>/tests/*.yaml` (tests créés ou modifiés dans Studio) |
| `pp apps tests sync [App…]` | écrit `tests/*.yaml` dans le `.msapr` (défaut : toutes les apps qui ont un dossier `tests/`) |
| `pp apps sync` | fait aussi la synchronisation des tests, avec les tables et les réglages |
| `pp apps tests run [App…]` | joue les tests en local, sans publier l'app (voir « Exécution locale ») ; code de sortie 1 si un cas échoue |

Ensuite `pp pack` / `pp push` comme d'habitude. **Pour que les tests soient jouables, l'app doit être publiée** : si Test Studio le demande au premier « Lire » (« Vous devez publier les changements de votre test avant de le lire »), publier depuis Studio. Test Studio s'ouvre depuis l'app en édition : Outils avancés → Ouvrir les tests ; le play link d'une suite ou d'un cas (Copier le lien de lecture) est stable et utilisable dans un navigateur ou un pipeline. Le lecteur joue les tests sans afficher de résultat : seuls `OnTestCaseComplete` / `OnTestSuiteComplete` (`_app.yaml`) les exposent, par exemple en les enregistrant dans une table. Un cas sans étape n'est pas jouable (Lire et le lien grisés).

Le validateur `pa-tests` vérifie le schéma des YAML, l'unicité des noms de suites et de cas et des GUID, et que le `.msapr` contient exactement les tests déclarés (erreur `sync` sinon : `pp apps sync` ou `pp apps tests pull`). Une erreur bloque `pack`, `push` et `check`.

Les formules (étapes et `_app.yaml`) sont typées par `pa-formulas` comme celles des écrans ([powerfx.md](powerfx.md)) : noms de contrôles, variables et colonnes, types des arguments. En plus :

- `Assert` attend un booléen ; `Assert` et `SetProperty` sont refusés hors des tests ;
- `SetProperty` attend la propriété d'un contrôle, parmi celles de la [table de la doc](https://learn.microsoft.com/power-platform/power-fx/reference/function-setproperty) (`TextInput.Text`, `Toggle.Value`, `ComboBox.SelectedItems`…) ; propriété d'un Label, d'un écran ou absente de la table refusée, variable refusée ; contrôles hors de la table (modernes…) non vérifiés. La valeur n'est pas typée : Studio accepte un nombre dans `TextInput.Text` ;
- `TestCaseResult` (`Traces` : `Message`, `Timestamp`) et `TestSuiteResult` : champs de la doc, typés (identifiants et noms en texte, dates, `Success` booléen, `TestsPassed` / `TestsFailed` nombres), chacun dans sa propriété ; ailleurs, nom inconnu, comme `TestCaseInfo`.

Règles et messages relevés dans Studio (Test Studio et éditeur).

## Exécution locale

`pp apps tests run [App…]` joue les suites en local, sans publier l'app, sur le runtime de la bibliothèque Pp.Canvas. Fonctionnement, fonctions et contrôles pris en charge, limites : [powerfx.md](powerfx.md#exécution-locale).

Par cas : app neuve (`App.OnStart`, écran de départ), `OnTestCaseStart`, étapes dans l'ordre, `OnTestCaseComplete` ; `OnTestSuiteComplete` après le dernier cas de la suite. Après chaque étape, le temps avance jusqu'à la prochaine échéance d'un timer ([controls.md de Pp.Canvas](https://forgejo.gdelaunay.fr/gdelaunay/pp-canvas/src/branch/main/docs/fr/controls.md)). Un cas échoue au premier `Assert` faux (son message) ou à la première erreur (formule invalide, fonction non prise en charge) ; les étapes suivantes ne sont pas jouées. Un cas sans étape est ignoré. Code de sortie 1 si un cas échoue.

### Réglages

`tests/_runtime.yaml`, propre à l'exécution locale (ni envoyé dans le `.msapr` par `sync`, ni touché par `pull`) :

```yaml
User:                        # User() ; par défaut « Utilisateur de test », test@example.com
  FullName: Ana Test
  Email: ana@test.fr
  EntraObjectId: 00000000-0000-0000-0000-000000000001
Params:                      # Param("mode") ; paramètre absent : vide
  mode: demo
```

### Données de test

Les tables Dataverse de l'app partent des lignes de `tests/data/*.yaml` ou `*.csv`, rechargées au début de chaque cas ; sans fichier, elles sont vides. Format de [`pp data`](data.md) (un fichier par table, nom de fichier ou `Table:`), lu hors ligne d'après les tables du `.msapr` :

```yaml
# apps/<App>/tests/data/Projets.yaml
Table: Projets pp            # nom de la source dans l'app, nom logique ou nom du jeu d'entités
Records:
  - Nom: Alpha               # nom d'affichage, nom logique, ou nom logique sans préfixe (Code → pptst_code)
    Code: P1
    Statut: Actif            # choix : libellé ou valeur ; Oui/Non : aussi true / false
    Tags: [A, C]             # choix multiple (CSV : A;C)
    DateDebut: 2026-11-01
```

```csv
pptst_titre,pptst_projet
Écrire,Alpha
```

- lookup : GUID de la ligne visée (sa clé primaire), valeur de son nom principal, ou `{ colonne: valeur }` ; la ligne visée doit être dans les données de test ;
- clé primaire : `Id` (YAML) ou colonne `<table>id`, générée si absente ; les relations 1-N (`Projet.'Tâches pp'`) sont déduites des lookups ;
- colonnes image, fichier et non typées : non prises en charge ;
- une table, une colonne ou une valeur qui ne correspond pas au schéma arrête l'exécution, avec le fichier, la ligne et la colonne.

### Connecteurs simulés

Les opérations des connecteurs d'action (Office 365 Users, connecteurs personnalisés…) renvoient les réponses de `tests/connectors/*.yaml`, un fichier par connecteur (fichiers commençant par `_` ignorés). Ni envoyés dans le `.msapr` par `sync`, ni touchés par `pull`. Sans cas pour un appel : erreur de la formule, avec ses arguments.

```yaml
# apps/<App>/tests/connectors/Office365Users.yaml
Connector: office365users            # nom dans l'app ou de l'API ; défaut : nom du fichier
Operations:
  MyProfileV2:                       # un cas, ou une liste de cas
    Response:
      displayName: Alice Martin
      hireDate: 2024-03-01T08:00:00Z
      businessPhones: [01 02 03 04 05]
  UserProfileV2:
    - Args: { id: bob@contoso.com }  # paramètres, obligatoires ou optionnels ; sans Args : tout appel
      Response: { displayName: Bob Durand }
    - Error: Utilisateur introuvable # appel refusé : erreur ErrorKind.Network
  UpdateMyProfile: {}                # opération sans réponse : true
```

- Premier cas dont les `Args` sont tous égaux aux arguments passés.
- Vérifié d'après la description du connecteur dans le `.msapr` (WADL) par `pa-formulas`, dès `pp validate`, et au lancement de `pp apps tests run` : connecteur de l'app, opérations et paramètres connus, champs et types de `Response` ; `Response` partielle acceptée (champs absents vides).

## Identifiants et stabilité

- **Suites et cas** : identifiés dans l'app par un GUID, qui fait le play link (`__PATestSuiteId` / `__PATestCaseId`). `Id` dans le YAML le fixe ; absent, il est **dérivé du nom** (UUID v5 de l'Id de l'app et du nom) : même YAML sur deux machines = mêmes liens. Renommer une suite ou un cas sans `Id` explicite change son GUID ; `pp apps sync` écrit l'`Id` dérivé dans le fichier pour figer le lien.
- **`ControlUniqueId`** : numérotation interne des contrôles du `.msapr`. Ceux des tests existants sont conservés, les nouveaux nœuds prennent la suite du dernier id des `Controls/*.json`.
- **Fichier `AppTests/<id>.json`** : `<id>` = `ControlUniqueId` du nœud racine `AppTest` (relevé sur une app Studio : `2.json`). Créé à la première sync si l'app n'a pas de tests.

## Format dans le `.msapr` (relevé)

Relevé sur une app créée et publiée dans Studio : `reference/apptests/studio-sample.json`. Un seul fichier `msapp/AppTests/<id>.json`, arbre de contrôles :

```
AppTest   (Name « Test_7F478737223C4B69 » ; Rules : OnTestStart, OnTestComplete, OnTestSuiteComplete)
  └ TestSuite   (Name = GUID ; Rules : DisplayName, Description — littéraux Power Fx)
      └ TestCase   (Name = GUID ; Rules : DisplayName, Description, Step1…StepN, TestStepsMetadata)
```

- `TestStepsMetadata` : littéral Power Fx contenant un JSON `[{Description, Rule: "StepN", ScreenId: null}]` — les descriptions affichées dans la grille de Test Studio. Studio recopie la formule comme description quand elle est laissée vide, dans la locale de l'éditeur (`;` en français) : `pp apps tests pull` ne reprend pas ces copies dans le YAML, `pp apps sync` les conserve tant que la formule ne change pas et laisse vide la description d'une nouvelle étape qui n'en a pas. Studio l'affiche vide (la colonne Action montre la formule) ; le volet de lecture ne montre alors que le numéro de l'étape.
- Les noms internes des propriétés globales sont `OnTestStart`, `OnTestComplete`, `OnTestSuiteComplete` (pas de propriété par suite : le panneau « Tester » de Studio est global à l'app, malgré ce que dit la doc).
- Studio écrit le fichier en CRLF, sans BOM, avec un ordre de `ControlPropertyState` qui lui est propre (repris pour des fichiers identiques).
- Aller-retour vérifié hors ligne par `node scripts/canvas-tests-roundtrip.mjs` : pull → YAML → sync redonne un fichier identique au sample ; `node scripts/pa-tests-validator-test.mjs` couvre le validateur, `node scripts/pa-formulas-connectors-test.mjs` la vérification des connecteurs.

## Limites

- **Exécution locale** : limitée à ce que couvre le runtime ([powerfx.md](powerfx.md#limites-de-lexécution)) ; Studio et le play link restent la référence.
- Les tests ne sont pas extraits en pa.yaml et n'apparaissent pas dans les sources `Src/` : tout passe par le `.msapr`.

Code : `core/canvas-tests.mjs` (YAML ↔ JSON), `cli/commands/apps.mjs` (commandes), `validators/pa-tests/` (validateur), `validators/pa-formulas/` (formules, réponses simulées), `engine/fx/` (exécution locale : [powerfx.md](powerfx.md#exécution-locale)).
