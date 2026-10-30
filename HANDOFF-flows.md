# Handoff : flows Power Automate

La spec complète est dans `docs/pistes/flows.md`, à lire en premier. Cette fiche dit ce qui est fait, ce qui reste, et les pièges connus.

## Fait (phases 1 à 4, non commité)

| Fichier | Rôle |
|---|---|
| `scripts/flows-upstream.mjs` | Génère `reference/flows/functions.json` et `builtins.json` depuis `_upstream/logic-apps/` (LogicAppsUX). Il importe les `.ts` directement (type stripping de Node 24 et hooks `registerHooks` qui remplacent intl et utils par un module factice). |
| `reference/flows/UPSTREAM.md` | Commit source, licence, commandes pour régénérer (clone sparse). |
| `core/json-pos.mjs` | `parseJson(text)` → `{ value, pos }`, avec `pos` : pointeur JSON → `{ line, col }`. |
| `core/wdl/expression.mjs` | Portage du scanner et du parser LogicAppsUX : `parseTemplate`, `parseExpression`, `functionCalls`. Positions = index dans la chaîne. |
| `validators/flows-schema/` | Validateur (structure, `runAfter`, expressions, références, connexions, flows enfants). `test.mjs` : cas du parser et comparaison des diagnostics des fixtures avec `expected.txt` (`-u` pour régénérer, puis relire le diff). |
| `validators/flows-schema/fixtures/` | 5 flows réels du maker (`manuel`, `scheduled`, `dataverse`, `powerapp`, `all_actions`) et `broken` (erreurs voulues). `walk` ignore les dossiers `fixtures`. |

Pour vérifier : `node validators/flows-schema/test.mjs` puis `node cli/pp.mjs validate`, qui doit sortir 0 erreur et 4 avertissements de connexion attendus.

## Reste à faire

5. **`pp flows` et `pp flows new <Nom> [--template manual|schedule|dataverse]`**
   - Ajouter `cli/commands/flows.mjs` sur le modèle de `cli/commands/variables.mjs` ou `connections.mjs`, et compléter l'aide de `cli/pp.mjs`.
   - Plan : liste des flows de la solution (`Workflows/*.json.data.xml` : nom, `StateCode`), références manquantes.
   - `new` :
     - copier `templates/flows/<template>.json` (à créer à partir des fixtures) ;
     - écrire `Workflows/<Nom>-<GUID>.json` et `.json.data.xml` (le modèle XML est dans `docs/pistes/flows.md`, avec `ModernFlowType`) ;
     - ajouter le `RootComponent type="29"` dans `Other/Solution.xml` via `core/solution.mjs`, comme `pp apps new`.
   - Test : `new`, puis `push`, puis `pull`, sans diff.
6. **`pp flows activate [Nom…]`** : vérifier les liaisons (logique de `core/connections.mjs`), puis `PATCH workflows(<id>)` `{ statecode: 1, statuscode: 2 }` (client Web API de `core/dataverse.mjs`). Remonter l'erreur brute. Ensuite, intégrer à `pp push` (proposition, ou `--activate`) et à `pp check` (flows désactivés).
7. **`pp flows connectors refresh | get <shared_x>`** : `connectors.json` (connecteurs Microsoft) et `connectors/<nom>.json` (opérations réduites, issues du swagger). L'URL exacte du swagger est à tester (voir les questions ouvertes de la spec). Puis, dans `flows-schema` : `operationId` connu, paramètres obligatoires présents, aucun paramètre inconnu. Si le connecteur est absent du référentiel, on saute la validation et on affiche une note.
8. **Docs** : `docs/flows.md` (usage, état actuel), `ROADMAP.md`, et un exemple de flow écrit par `pp init`.

## Pièges connus

- Les métadonnées d'un flow sont dans `*.json.data.xml`, pas dans `customizations.xml`.
- Les statuts `runAfter` peuvent être en majuscules (`SUCCEEDED`) : les comparer sans tenir compte de la casse.
- Le préfixe du publisher n'est pas connu hors ligne. Les noms logiques de référence se comparent sans préfixe à `connections.yaml`.
- Le `pp pull` peut vider la solution locale si pac plante : voir `BUG-pull.md`.
- `functions.json` contient quelques fonctions propres à Logic Apps (`xpath`, `formDataValue`…), qui sont donc acceptées dans un flow.
- Les échappements JSON (`\"`) dans une expression décalent la colonne du diagnostic. C'est voulu.

## Règles du projet

Réponses et doc en français, concises. Commentaires utiles, pas de paraphrase du code. La doc décrit l'état actuel, pas l'historique. Toujours demander avant de committer, et jamais de trailer `Co-Authored-By`.
