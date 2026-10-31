# Power Automate (spécification, en cours)

Fait : référentiel (`reference/flows/`), parser d'expressions (`core/wdl/expression.mjs`), JSON avec positions (`core/json-pos.mjs`), validateur `flows-schema` (structure, graphe, expressions, connexions, flows enfants ; tests : `node validators/flows-schema/test.mjs`). Commandes `pp flows`, `new`, `activate`, intégrées à `push` et `check` ([docs/flows.md](../flows.md)). Reste : `pp flows connectors` et la validation des opérations de connecteur.

Objectif : écrire, valider et déployer des flows cloud depuis le repo, sans le designer, avec le même cycle que le reste (`validate` → `push` → `check`). Tous les connecteurs sont couverts, parce qu'une action de connecteur a toujours la même forme : seul le contenu (`operationId`, paramètres) varie.

Rien n'est à rétro-ingénierer. Le designer Power Automate repose sur [Azure/LogicAppsUX](https://github.com/Azure/LogicAppsUX) (MIT), qui contient le scanner et le parser des expressions, le catalogue des fonctions et les manifestes des actions built-in. Les connecteurs non Microsoft sont dans [microsoft/PowerPlatformConnectors](https://github.com/microsoft/PowerPlatformConnectors) (MIT). Le moteur d'exécution reste fermé, mais on n'en a pas besoin : tout ici est statique.

## Format dans la solution

Un flow, c'est deux choses dans la solution décompressée :

- `src/Workflows/<Nom>-<GUID>.json` : la définition ;
- `src/Workflows/<Nom>-<GUID>.json.data.xml` : le `<Workflow>` (métadonnées), plus un `RootComponent type="29"` dans `solution.xml`.

```xml
<Workflow WorkflowId="{guid}" Name="Relance des devis">
  <JsonFileName>/Workflows/Relancedesdevis-GUID.json</JsonFileName>
  <Type>1</Type><Subprocess>0</Subprocess><Category>5</Category><Mode>0</Mode><Scope>4</Scope>
  <OnDemand>0</OnDemand><TriggerOnCreate>0</TriggerOnCreate><TriggerOnDelete>0</TriggerOnDelete>
  <AsyncAutodelete>0</AsyncAutodelete><SyncWorkflowLogOnFailure>0</SyncWorkflowLogOnFailure>
  <StateCode>1</StateCode><StatusCode>2</StatusCode><RunAs>1</RunAs><IsTransacted>1</IsTransacted>
  <IntroducedVersion>1.0.0.0</IntroducedVersion><IsCustomizable>1</IsCustomizable>
  <BusinessProcessType>0</BusinessProcessType><IsCustomProcessingStepAllowedForOtherPublishers>1</IsCustomProcessingStepAllowedForOtherPublishers>
  <PrimaryEntity>none</PrimaryEntity>
  <LocalizedNames><LocalizedName languagecode="1036" description="Relance des devis" /></LocalizedNames>
</Workflow>
```

`Category 5` = flow moderne. Relevé sur les flows du maker : `<ModernFlowType>0</ModernFlowType>` avant `PrimaryEntity`, `IntroducedVersion` = `1.0`, nom localisé en 1033.

Le JSON :

```json
{
  "properties": {
    "connectionReferences": {
      "shared_office365": {
        "runtimeSource": "embedded",
        "connection": { "connectionReferenceLogicalName": "pptst_outlook" },
        "api": { "name": "shared_office365" }
      }
    },
    "definition": {
      "$schema": "https://schema.management.azure.com/providers/Microsoft.Logic/schemas/2016-06-01/workflowdefinition.json#",
      "contentVersion": "1.0.0.0",
      "parameters": { "$connections": { "defaultValue": {}, "type": "Object" }, "$authentication": { "defaultValue": {}, "type": "SecureObject" } },
      "triggers": { "manual": { "type": "Request", "kind": "Button", "inputs": { "schema": {} } } },
      "actions": {
        "Envoyer_un_mail": {
          "type": "OpenApiConnection",
          "runAfter": {},
          "inputs": {
            "host": { "apiId": "/providers/Microsoft.PowerApps/apis/shared_office365", "connectionName": "shared_office365", "operationId": "SendEmailV2" },
            "parameters": { "emailMessage/To": "@triggerBody()?['email']", "emailMessage/Subject": "Relance" },
            "authentication": "@parameters('$authentication')"
          }
        }
      }
    }
  },
  "schemaVersion": "1.0.0.0"
}
```

Points à retenir :

- `connectionReferences` est indexé par une clé locale (`connectionName` dans `host`), qui pointe vers la référence de connexion (`connectionReferenceLogicalName`), donc vers `connections.yaml`.
- Les paramètres d'une action de connecteur sont aplatis selon le swagger (`emailMessage/To`).
- Authentification d'une action de connecteur : `@parameters('$authentication')`, ou `{ "type": "Raw", "value": "@json(decodeBase64(triggerOutputs().headers['X-MS-APIM-Tokens']))['$ConnectionKey']" }` quand la référence est en `runtimeSource: invoker`.
- Les statuts de `runAfter` peuvent être en majuscules (`SUCCEEDED`).
- Flow enfant : `type: Workflow`, `inputs.host.workflowReferenceName` = GUID du flow appelé.
- Types Power Automate en plus de Logic Apps : `OpenApiConnection`, `OpenApiConnectionWebhook` et `OpenApiConnectionNotification` (déclencheurs), `Workflow` (flow enfant), `Request` avec `kind: Button | Http | PowerApp…`.

## Source de vérité

Le JSON pullé reste la source : `pp pull` l'extrait déjà, `pp push` le réimporte. Pas de DSL YAML au départ. Le designer reste utilisable et on ne perd rien en aller-retour. Un format YAML d'écriture pourra venir plus tard (voir « Plus tard »), en le compilant vers ce JSON.

## Référentiel

Tout est figé dans `reference/flows/`, versionné, et lu hors ligne. L'API n'est appelée que pour rafraîchir ou pour compléter un connecteur manquant.

```
reference/flows/
  functions.json            catalogue des fonctions d'expression (LogicAppsUX)
  builtins.json             entrées des built-ins par type WDL (Type ou Type/kind) (manifestes LogicAppsUX)
  connectors.json           liste des connecteurs first-party (nom, titre, éditeur, tier)
  connectors/<nom>.json     opérations d'un connecteur, extraites du swagger (à la demande)
  UPSTREAM.md               commits sources, licences MIT, comment régénérer
```

### Fonctions d'expression

Source : `libs/designer-ui/src/lib/workflow/languageservice/templatefunctions.ts` (environ 4 500 lignes). On y trouve chaque fonction avec ses groupes, `signatures[]`, `parameters[]` (nom, type, `isVariable` pour le variadique) et sa description. Les descriptions passent par `intl.formatMessage({ defaultMessage })` : le script d'extraction résout `Resources.X` vers son `defaultMessage`.

Script : `scripts/flows-upstream.mjs` importe les sources TS de `_upstream/logic-apps/` (type stripping de Node, dépendances remplacées par un module factice) et écrit `functions.json` :

```json
{ "name": "substring", "group": "string", "signatures": [{ "params": [{ "name": "text", "type": "string" }, { "name": "startIndex", "type": "integer" }, { "name": "length", "type": "integer", "optional": true }] }], "doc": "Returns a subset of characters from a string." }
```

Le catalogue ne donne pas le type de retour : il n'est pas extrait.

Fonctions propres à Power Automate à vérifier dans le catalogue : `workflow()`, `listCallbackUrl()`, `triggerOutputs()`, `outputs()`/`body()` sur un déclencheur, `items()`, `iterationIndexes()`, `result()`.

### Actions built-in

Source : `libs/logic-apps-shared/src/designer-client-services/lib/base/manifests/` (condition, foreach, until, switch, scope, variables, http, parsejson, query, select, join, csvtable, htmltable, response, request, schedule, terminate, datetime) et `…/consumption/manifests/` (compose, inlinecode…). Chaque manifeste décrit `inputs` en JSON Schema, avec ses obligatoires, et les sorties. Il y a aussi des réglages (`runAfter`, `limit`, `operationOptions`, concurrence).

L'extraction ne garde que `inputs`, `outputs`, `settings` et le couple `type`/`kind`. Elle ignore les icônes, les libellés et les connecteurs agentiques et MCP, qu'on n'utilise pas.

### Connecteurs

- **Liste first-party** dans `connectors.json`. Elle est générée par `pp flows connectors refresh` depuis `GET https://api.powerapps.com/providers/Microsoft.PowerApps/apis?api-version=2016-11-01&$filter=environment eq '<envId>'` (ou `pa connector list`, déjà utilisé par `pp connections`). On filtre sur `publisher` = Microsoft, et on garde `name`, `displayName`, `publisher`, `tier` (Standard ou Premium) et `isCustomApi`. Cette liste sert aux validateurs connections-schema et flows : un nom de connecteur inconnu est signalé, avec la suggestion la plus proche.
- **Détail d'un connecteur à la demande** : `pp flows connectors get <shared_x>` récupère le swagger (`GET …/apis/<nom>?api-version=2016-11-01&$filter=environment eq '<envId>'` : `properties.swagger`, à confirmer). Il écrit dans `connectors/<nom>.json` une vue réduite par `operationId` : méthode, chemin, paramètres aplatis comme dans le JSON du flow (`emailMessage/To`), obligatoires, types, `x-ms-visibility`, dépréciation, et réponse (pour `body('X')?['champ']`). Le swagger brut n'est pas gardé, il est trop gros.
- **Connecteurs tiers** : documentation seulement, dans `docs/flows.md` (section « Connecteurs tiers »). On n'en fait pas de catalogue.
  - [microsoft/PowerPlatformConnectors](https://github.com/microsoft/PowerPlatformConnectors) : `certified-connectors/<Nom>/apiDefinition.swagger.json` et `independent-publisher-connectors/`, `apiProperties.json` pour les métadonnées.
  - [Référence des connecteurs](https://learn.microsoft.com/connectors/connector-reference/) sur Microsoft Learn : liste complète avec l'éditeur et une page par connecteur (`learn.microsoft.com/connectors/<nom>/`).
  - Sinon, `pp flows connectors get` marche pour tout connecteur visible dans l'environnement, tiers ou custom compris.

Un connecteur absent de `connectors/` n'est pas une erreur : la validation des paramètres est simplement sautée, avec une note qui donne la commande à lancer.

## Expressions

Une valeur JSON est une expression quand elle commence par `@` :

- `"@expr"` : la valeur entière est le résultat, typé ;
- `"texte @{expr} texte"` : interpolation, le résultat est une chaîne ;
- `"@@"` : `@` littéral en début de chaîne.

Grammaire : littéraux (chaîne `'…'` avec `''` pour échapper, nombre, `true`/`false`/`null`), appel `f(a, b)`, accès `.x`, `['x']`, `?['x']`, `?.x`, `[0]`. Pas d'opérateurs : `add()`, `equals()` et les autres sont des fonctions.

### Reprise de LogicAppsUX

`libs/logic-apps-shared/src/parsers/lib/expression/` (`scanner.ts`, `parser.ts`, `evaluator.ts`), cloné en sparse dans `_upstream/logic-apps/` (ignoré par git, commit dans `reference/flows/UPSTREAM.md`). Portage dans `core/wdl/expression.mjs`, JS sans dépendances, avec l'en-tête MIT. Chaque appel de fonction et chaque erreur portent leur index dans la chaîne, converti en ligne et colonne du fichier. Les échappements JSON (`\"`) décalent la colonne : approximation acceptée.

`evaluator.ts` n'est pas nécessaire pour la validation. On le garde de côté pour un éventuel `pp flows run --dry` (voir « Plus tard »).

### Positions dans le JSON

`core/json-pos.mjs` : parseur JSON qui renvoie la valeur et une table pointeur JSON → ligne et colonne.

## Validateur `flows-schema`

`match` : `solutions/*/src/Workflows/*.json`. Diagnostics au format habituel (`fichier:ligne:col`).

Structure :
- un seul déclencheur ;
- `type` connu (built-ins + `OpenApiConnection*` + `Workflow`), `kind` connu pour `Request` ;
- `inputs` conformes au manifeste du built-in : champs obligatoires, types, valeurs d'enum.

Graphe :
- chaque `runAfter` pointe vers une action **du même niveau** (même scope), avec des statuts valides (`Succeeded`, `Failed`, `Skipped`, `TimedOut`) ;
- pas de cycle (branches parallèles admises) ;
- noms d'action uniques dans tout le flow (le WDL l'exige, imbrication comprise).

Expressions :
- syntaxe (scanner et parser), erreur positionnée dans la chaîne ;
- fonction connue, arité conforme à l'une des signatures ;
- `actions('X')`, `body('X')`, `outputs('X')`, `result('X')` : X existe **et** s'exécute avant (ancêtre via `runAfter` ou scope englobant), sinon erreur « référence une action qui n'a pas encore tourné » ;
- `items('X')` : X est un `Foreach` englobant ; `iterationIndexes('X')` : un `Foreach` ou un `Until` englobant ;
- dans l'`expression` d'un `Until`, les actions de la boucle sont visibles ;
- `variables('v')` : `v` est initialisée par un `InitializeVariable` au niveau racine. Le WDL interdit de l'initialiser dans un scope : erreur dans ce cas ;
- `parameters('p')` : `p` est déclaré dans `definition.parameters`. `$connections` et `$authentication` sont toujours acceptés ;

Connexions :
- chaque `host.connectionName` est une clé de `properties.connectionReferences` ;
- chaque `connectionReferenceLogicalName` correspond à une référence de `connections.yaml`, comparée sans le préfixe, qui dépend de l'environnement (warning sinon) ;
- l'`api.name` de la référence correspond au `Connector` déclaré dans `connections.yaml` ;
- clés de `connectionReferences` non utilisées : warning.

Flows enfants : le GUID de `workflowReferenceName` est un flow de la solution (warning).

Opérations de connecteur (si `connectors/<nom>.json` est présent) :
- `operationId` existe ; s'il est déprécié ou interne (`x-ms-visibility: internal`), warning ;
- paramètres obligatoires présents, aucun paramètre inconnu ;
- `body('X')?['champ']` sur une action de connecteur : `champ` existe dans la réponse (warning).

## Commandes

```
pp flows                          # plan : flows de la solution, état (actif ou non), références manquantes
pp flows new <Nom> [--template manual|schedule|dataverse]
pp flows activate [Nom…]          # active après import (défaut : tous ceux du repo)
pp flows connectors refresh       # régénère reference/flows/connectors.json
pp flows connectors get <shared_x>  # swagger → reference/flows/connectors/<nom>.json
```

`--env` et `--yes` comme ailleurs.

- **`new`** : copie `templates/flows/<template>.json` (déclencheur manuel, planifié `Recurrence`, Dataverse `OpenApiConnectionWebhook` sur `shared_commondataserviceforapps`/`SubscribeWebhookTrigger`). Il génère le GUID, écrit `Workflows/<Nom>-<GUID>.json`, écrit `Workflows/<Nom>-<GUID>.json.data.xml` et le `RootComponent` dans `solution.xml`, et pour le modèle Dataverse, la référence dans `connections.yaml` si elle manque. Il passe par `core/solution.mjs` pour l'XML, comme `pp apps new`.
- **`activate`** : un flow importé reste désactivé tant que ses références ne sont pas liées. On vérifie les liaisons (même logique que `pp connections`), puis `PATCH workflows(<id>)` avec `{ statecode: 1, statuscode: 2 }` sur la Web API Dataverse. Pour un échec, on remonte le message brut de l'erreur, qui nomme en général la connexion fautive. Le propriétaire du flow doit posséder les connexions ou en avoir le partage (voir [connections.md](../connections.md)).
- **`pp push`** : propose `activate` à la fin si la solution contient des flows (ou le fait directement avec `--activate`).
- **`pp check`** : liste les flows désactivés ou en erreur.

## Phases

1. ~~Matière~~ : `validators/flows-schema/fixtures/` (5 flows du maker, plus `broken` pour les erreurs).
2. ~~Référentiel~~ (reste `pp flows connectors refresh`).
3. ~~Expressions~~.
4. ~~Validateur `flows-schema`~~.
5. ~~`pp flows new` et modèles~~.
6. ~~`pp flows activate`, intégration à `push` et `check`~~.
7. **`pp flows connectors get`** et validation des opérations.
8. `docs/flows.md` (usage, état actuel), mise à jour de la roadmap et de `pp init`.

## Plus tard

- **YAML d'écriture** (`flows/*.yaml`) compilé vers le JSON : actions en liste ordonnée (le `runAfter` est déduit de l'ordre, explicite si parallèle), paramètres non aplatis, références de connexion par leur `Name` du YAML. C'est seulement utile si l'écriture à la main du JSON s'avère pénible.
- **`pp flows run --dry`** : évaluer les expressions avec `evaluator.ts` sur des entrées fictives.
- **Flows enfants** (`Workflow`) : vérifier que le flow appelé est dans la solution et que ses entrées correspondent.
- **Complétion dans Zed** : JSON Schema avec `functions.json`, si le LSP JSON le permet.

## Questions ouvertes

- L'URL et le format exacts de l'API pour le swagger d'un connecteur (`properties.swagger` ou `export=true`) : à tester.
- `functions.json` contient quelques fonctions propres à Logic Apps (`xpath`, `formDataValue`…), donc acceptées à tort dans un flow : à filtrer si ça gêne.
