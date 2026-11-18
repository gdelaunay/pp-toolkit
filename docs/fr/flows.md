# Flows Power Automate (`pp flows`)

Les flows cloud de la solution sont dans `solutions/<solution>/src/Workflows/` : `<Nom>-<GUID>.json` (définition, source de vérité) et `.json.data.xml` (métadonnées). `pp pull` les extrait, `pp push` les importe, `pp validate` les vérifie (validateur `flows-schema`). Le designer reste utilisable : rien ne se perd à l'aller-retour.

## Utilisation

```
pp flows                       # état de chaque flow dans l'environnement, références pas prêtes
pp flows new <Nom> [--template manual|schedule|dataverse]
pp flows activate [Nom…]       # défaut : tous les flows désactivés
pp push --activate             # importe, puis active les flows désactivés
pp flows connectors refresh    # liste des connecteurs de l'environnement → connectors/_list.json
pp flows connectors get <shared_x…>   # opérations d'un connecteur → connectors/<nom>.json
```

`--env` choisit l'environnement (défaut : dev). `pp check` affiche aussi l'état des flows. `pp validate --file <flow>.json` (ou son `.json.data.xml`) ne valide que ce flow.

## Écrire un flow

Le JSON de `Workflows/` s'écrit directement (le `.data.xml` ne bouge pas). Références, hors ligne :

| Besoin | Où |
|---|---|
| Nom d'un connecteur (`shared_x`) | `connectors.json` de `reference/flows/` (installation du toolkit), ou `connectors/_list.json` du projet |
| Opérations d'un connecteur : `operationId`, paramètres (chemin aplati, obligatoires, `advanced`), champs de la réponse | `connectors/<nom>.json` du projet, sinon celui de `reference/flows/` (installation du toolkit) pour les connecteurs courants (`pp flows connectors get <nom>` s'il manque) |
| Built-ins (`If`, `Foreach`, `Until`, `Switch`, `Scope`, variables, `Compose`, `ParseJson`, `Select`, `Http`…) : entrées | `builtins.json` de `reference/flows/` (installation du toolkit) |
| Fonctions d'expression et signatures | `functions.json` de `reference/flows/` (installation du toolkit) |

Syntaxe :

- Actions dans `definition.actions`, indexées par leur nom (`Envoyer_un_mail`, sans espaces), qui sert aux références.
- Ordre : `runAfter: { "Action_précédente": ["Succeeded"] }` ; `{}` = première action de son niveau. Statuts : `Succeeded`, `Failed`, `Skipped`, `TimedOut` (gestion d'erreur : `["Failed", "TimedOut"]`).
- Imbrication : `actions` d'un `If`, `Foreach`, `Until`, `Scope` ; `else.actions` d'un `If` ; `cases.<nom>.actions` et `default.actions` d'un `Switch`.
- Expressions : `"@expr"` (valeur typée), `"texte @{expr}"` (chaîne), `"@@"` (`@` littéral). Chaînes `'…'` (`''` échappe), accès `?['champ']`, pas d'opérateurs (`equals()`, `add()`, `and()`…).
- Valeurs : `triggerBody()`, `body('Action')`, `outputs('Action')`, `items('Boucle')` dans un `Foreach`, `variables('v')` (`InitializeVariable` à la racine).

```json
"Condition": {
  "type": "If",
  "expression": { "and": [{ "equals": ["@triggerBody()?['statut']", "ok"] }] },
  "actions": { … },
  "else": { "actions": { … } },
  "runAfter": { "Envoyer_un_mail": ["Succeeded"] }
}
```

Boucle : écrire → `pp validate --file <flow>.json` → `pp push --activate` → déclencher et lire l'exécution dans le portail. Après une modification dans le designer : `pp pull`.

## Format

- `properties.connectionReferences` est indexé par une clé locale (le `connectionName` de `inputs.host`) qui pointe vers la référence (`connectionReferenceLogicalName`), décrite dans `connections.yaml`.
- Action de connecteur : `type: OpenApiConnection` (déclencheurs : `OpenApiConnectionWebhook`, `OpenApiConnectionNotification`), `inputs.host` (`apiId`, `connectionName`, `operationId`), `inputs.parameters` aplatis selon le swagger (`emailMessage/To`, `item/<colonne>`), `authentication: "@parameters('$authentication')"`.
- Lookup Dataverse : `item/<NomDeNavigation>@odata.bind` = `/<entityset>(<id>)`.
- Flow enfant : `type: Workflow`, `inputs.host.workflowReferenceName` = GUID du flow appelé.
- Les statuts de `runAfter` peuvent être en majuscules (`SUCCEEDED`) : la casse est libre.
- Métadonnées dans `<Nom>-<GUID>.json.data.xml` (`Category` 5 = flow moderne), pas dans `customizations.xml` ; le flow est déclaré par un `RootComponent type="29"` dans `Other/Solution.xml`.

## Créer un flow

`pp flows new` copie `templates/flows/<modèle>.json`, écrit les deux fichiers dans `Workflows/` et déclare le flow dans `Other/Solution.xml`. Hors ligne.

| Modèle | Déclencheur |
|---|---|
| `manual` (défaut) | bouton (`Request`/`Button`) |
| `schedule` | `Recurrence`, tous les jours |
| `dataverse` | ajout d'une ligne (`SubscribeWebhookTrigger`), table `account` à adapter |

Le modèle `dataverse` utilise la référence de `connections.yaml` sur `shared_commondataserviceforapps`, ou l'y ajoute (`Name: Dataverse`). Ensuite : `pp connections push` et `pp connections link`, puis `pp push`.

## Activer

Un flow importé peut rester désactivé tant que ses références de connexion ne sont pas liées. `pp flows activate` vérifie d'abord chaque référence utilisée (existe dans l'environnement, liée à une connexion active, voir [connections.md](connections.md)), puis active le flow. En cas d'échec, le message du moteur est affiché tel quel : il nomme en général l'action ou la connexion fautive. Le propriétaire du flow doit posséder les connexions ou en avoir le partage.

## Connecteurs

Pour écrire une action de connecteur, il faut son `operationId` et ses paramètres. `pp flows connectors get shared_office365` récupère le swagger du connecteur dans l'environnement et en garde, par opération : résumé, paramètres aplatis comme dans le JSON du flow (`emailMessage/To`), obligatoires, types, enums, visibilité (`advanced`, `internal`), dépréciation et champs de la réponse. Les paramètres définis par l'environnement (colonnes d'une table Dataverse sous `item/`) sont listés dans `dynamic` : leur contenu n'est pas vérifié.

La liste des connecteurs (nom, nom affiché, éditeur, niveau) est livrée avec le toolkit (`reference/flows/connectors.json` de l'installation) et sert à choisir le connecteur. `pp flows connectors refresh` écrit celle de l'environnement dans `connectors/_list.json` du projet, qui la remplace alors. Les fiches des connecteurs courants sont livrées aussi (Dataverse, Office 365 Outlook, Mail, SharePoint, Teams, Office 365 Users, OneDrive Entreprise, Approbations). Les autres sont écrites dans `connectors/` du projet, à versionner : la validation donne le même résultat pour tous, CI comprise, et une fiche ne change que par un `get`. Une fiche du projet l'emporte sur celle livrée. Elles sont lues hors ligne. `pp push` et `pp flows` récupèrent d'eux-mêmes les fiches manquantes des connecteurs utilisés par les flows de la solution ; `pp validate`, hors ligne, se contente d'une note. Tout connecteur visible dans l'environnement marche, tiers compris ; les connecteurs custom, dont le swagger est propre à l'environnement, ne sont pas pris en charge. Pour un connecteur tiers sans environnement sous la main : [microsoft/PowerPlatformConnectors](https://github.com/microsoft/PowerPlatformConnectors) (swagger de chaque connecteur certifié) ou la [référence des connecteurs](https://learn.microsoft.com/connectors/connector-reference/).

API utilisée (non documentée publiquement, susceptible de changer ; jeton az pour `https://service.powerapps.com/`) : `GET https://api.powerapps.com/providers/Microsoft.PowerApps/apis[/<nom>]?api-version=2016-11-01&$filter=environment eq '<envId>'`, swagger dans `properties.swagger`.

## Validation (`flows-schema`)

- Structure : un déclencheur, types connus, entrées des built-ins conformes à leur manifeste, valeurs `case` d'un `Switch` (chaîne ou nombre, sans doublon).
- Graphe : `runAfter` vers une action du même niveau, statuts valides, pas de cycle, noms uniques.
- Expressions : syntaxe, fonctions connues et arité, `body('X')`/`outputs('X')` sur une action qui a déjà tourné, `items()` dans un `Foreach`, `variables()` initialisées à la racine, `parameters()` déclarés.
- Connexions : `connectionName` déclaré, référence présente dans `connections.yaml` (comparée sans préfixe), même connecteur.
- Flows enfants : flow appelé présent dans la solution.
- Opérations de connecteur (si la fiche existe, livrée ou dans `connectors/<nom>.json`, sinon une note donne la commande `get`) : `operationId` connu, dépréciée ou interne (warning), paramètres obligatoires présents, aucun paramètre inconnu (avec suggestion), `body('X')?['champ']` présent dans la réponse (warning). Connecteur absent de la liste et sans fiche : warning.

## Périmètre

- Fait : état des flows, création depuis les modèles (manual, schedule, dataverse), activation après vérification des références, fiches de connecteurs, validation hors ligne, import par `pp push`.
- Hors périmètre : déclenchement et suivi des exécutions (portail), édition graphique (designer du maker ; les modifications sont récupérées par `pp pull`).
