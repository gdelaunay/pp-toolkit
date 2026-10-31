# Handoff : flows Power Automate

La spec complète est dans `docs/pistes/flows.md`, l'usage dans `docs/flows.md`. Cette fiche dit ce qui reste et les pièges connus.

## Fait

Phases 1 à 6 : référentiel, parser d'expressions, validateur `flows-schema`, `pp flows` (plan), `pp flows new` (modèles `templates/flows/`), `pp flows activate`, `pp push --activate`, état des flows dans `pp check`. Aller-retour testé sur dev : new → push → pull sans diff.

Pour vérifier : `node validators/flows-schema/test.mjs`, puis `node cli/pp.mjs validate`.

## Reste à faire

7. **`pp flows connectors refresh | get <shared_x>`** : `connectors.json` (connecteurs Microsoft) et `connectors/<nom>.json` (opérations réduites, issues du swagger). L'URL exacte du swagger est à tester (voir les questions ouvertes de la spec). Puis, dans `flows-schema` : `operationId` connu, paramètres obligatoires présents, aucun paramètre inconnu. Si le connecteur est absent du référentiel, on saute la validation et on affiche une note.
8. Exemple de flow écrit par `pp init`.

## Pièges connus

- Les métadonnées d'un flow sont dans `*.json.data.xml`, pas dans `customizations.xml`.
- Les statuts `runAfter` peuvent être en majuscules (`SUCCEEDED`) : les comparer sans tenir compte de la casse.
- Le préfixe du publisher n'est pas connu hors ligne. Les noms logiques de référence se comparent sans préfixe à `connections.yaml`.
- Un flow importé sans référence arrive activé ; `BusinessProcessType` disparaît du `.data.xml` à l'export (absent du modèle de `new`).
- La fixture `all_actions` a des `case` booléens dans un `Switch` : le moteur refuse de l'activer, le validateur le signale.
- `functions.json` contient quelques fonctions propres à Logic Apps (`xpath`, `formDataValue`…), qui sont donc acceptées dans un flow.
- Les échappements JSON (`\"`) dans une expression décalent la colonne du diagnostic. C'est voulu.

## Règles du projet

Réponses et doc en français, concises. Commentaires utiles, pas de paraphrase du code. La doc décrit l'état actuel, pas l'historique. Toujours demander avant de committer, et jamais de trailer `Co-Authored-By`.
