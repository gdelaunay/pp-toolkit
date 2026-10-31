# Handoff : flows Power Automate

La spec complète est dans `docs/pistes/flows.md`, l'usage dans `docs/flows.md`. Cette fiche dit ce qui reste et les pièges connus.

## Fait

Phases 1 à 7 : référentiel, parser d'expressions, validateur `flows-schema`, `pp flows` (plan), `pp flows new` (modèles `templates/flows/`), `pp flows activate`, `pp push --activate`, état des flows dans `pp check`, `pp flows connectors refresh | get` et validation des opérations de connecteur. Aller-retour testé sur dev : new → push → pull sans diff.

Pour vérifier : `node validators/flows-schema/test.mjs`, puis `node cli/pp.mjs validate`.

## Reste à faire

8. Exemple de flow écrit par `pp init`.

## Pièges connus

- Les métadonnées d'un flow sont dans `*.json.data.xml`, pas dans `customizations.xml`.
- Les statuts `runAfter` peuvent être en majuscules (`SUCCEEDED`) : les comparer sans tenir compte de la casse.
- Le préfixe du publisher n'est pas connu hors ligne. Les noms logiques de référence se comparent sans préfixe à `connections.yaml`.
- Un flow importé sans référence arrive activé ; `BusinessProcessType` disparaît du `.data.xml` à l'export (absent du modèle de `new`).
- La liste des connecteurs de l'API omet quelques connecteurs masqués (`shared_sendmail`) : `get` marche quand même.
- La fixture `all_actions` a des `case` booléens dans un `Switch` : le moteur refuse de l'activer, le validateur le signale.
- `functions.json` contient quelques fonctions propres à Logic Apps (`xpath`, `formDataValue`…), qui sont donc acceptées dans un flow.
- Les échappements JSON (`\"`) dans une expression décalent la colonne du diagnostic. C'est voulu.

## Règles du projet

Réponses et doc en français, concises. Commentaires utiles, pas de paraphrase du code. La doc décrit l'état actuel, pas l'historique. Toujours demander avant de committer, et jamais de trailer `Co-Authored-By`.
