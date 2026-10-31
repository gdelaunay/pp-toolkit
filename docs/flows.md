# Flows Power Automate (`pp flows`)

Les flows cloud de la solution sont dans `solutions/<solution>/src/Workflows/` : `<Nom>-<GUID>.json` (définition, source de vérité) et `.json.data.xml` (métadonnées). `pp pull` les extrait, `pp push` les importe, `pp validate` les vérifie (validateur `flows-schema`). Le designer reste utilisable : rien ne se perd à l'aller-retour.

## Utilisation

```
pp flows                       # état de chaque flow dans l'environnement, références pas prêtes
pp flows new <Nom> [--template manual|schedule|dataverse]
pp flows activate [Nom…]       # défaut : tous les flows désactivés
pp push --activate             # importe, puis active les flows désactivés
```

`--env` choisit l'environnement (défaut : dev). `pp check` affiche aussi l'état des flows.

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

## Validation (`flows-schema`)

- Structure : un déclencheur, types connus, entrées des built-ins conformes à leur manifeste, valeurs `case` d'un `Switch` (chaîne ou nombre, sans doublon).
- Graphe : `runAfter` vers une action du même niveau, statuts valides, pas de cycle, noms uniques.
- Expressions : syntaxe, fonctions connues et arité, `body('X')`/`outputs('X')` sur une action qui a déjà tourné, `items()` dans un `Foreach`, `variables()` initialisées à la racine, `parameters()` déclarés.
- Connexions : `connectionName` déclaré, référence présente dans `connections.yaml` (comparée sans préfixe), même connecteur.
- Flows enfants : flow appelé présent dans la solution.

Les paramètres des actions de connecteur ne sont pas encore vérifiés.
