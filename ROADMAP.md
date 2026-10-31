# Roadmap

## État actuel

- Cycle pull → validate → pack → push / check.
- Canvas apps : validation sans Studio, `pp apps new` / `add-table` / `sync`, index des contrôles ([docs/canvas.md](docs/canvas.md)).
- Bibliothèques de composants : `pp libraries new`, mise à jour des apps qui les importent ([docs/canvas.md](docs/canvas.md#bibliothèques-de-composants)).
- Tests Test Studio : `pp apps tests` ([docs/tests.md](docs/tests.md)).
- Tables Dataverse : `pp tables`, diagramme `pp tables erd` ([docs/tables.md](docs/tables.md)).
- Vues et formulaires : `pp views`, `pp forms`, dans les deux sens ([docs/views-forms.md](docs/views-forms.md)).
- Apps model-driven : `pp mda` ([docs/model-apps.md](docs/model-apps.md)).
- Données Dataverse : `pp data` ([docs/data.md](docs/data.md)).
- Références de connexion : `pp connections` ([docs/connections.md](docs/connections.md)).
- Variables d'environnement : `pp variables` ([docs/variables.md](docs/variables.md)).
- Projet : `pp init`, `pp status`.
- Le repo sert aussi de projet de test.

## Power Automate

Fait : validateur `flows-schema`, `pp flows` (état), `pp flows new`, `pp flows activate`, `pp flows connectors` et validation des opérations de connecteur ([docs/flows.md](docs/flows.md)).

- **YAML d'écriture** (`flows/*.yaml`) compilé vers le JSON : actions en liste ordonnée (`runAfter` déduit de l'ordre), paramètres non aplatis, références par leur `Name`. Seulement si l'écriture du JSON s'avère pénible.
- **`pp flows run --dry`** : évaluer les expressions sur des entrées fictives (`evaluator.ts` de LogicAppsUX).
- **Complétion dans Zed** : JSON Schema tiré de `functions.json` et des fiches de connecteurs.

## Pistes

- **Référentiel enrichi** avec la doc Microsoft (`_upstream/canvas-apps/references/` : dépannage Layout, GridLayout, Power Fx, erreurs YamlSyntax), si un besoin se confirme.
- **Rôles de sécurité** : rôles et privilèges par table, déclarés en YAML, sur le modèle de `pp tables`.
- **Tables, logique** : règles métier.
- Lointain : `pp doc` (Markdown depuis `tables/*.yaml` et les apps), composants PCF, plugins .NET, ressources web.
