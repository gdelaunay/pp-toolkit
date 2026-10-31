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

Fait : validateur `flows-schema`, `pp flows` (état), `pp flows new`, `pp flows activate` ([docs/flows.md](docs/flows.md)). Reste : `pp flows connectors refresh | get` et la validation des opérations de connecteur, exemple de flow dans `pp init`. Spécification : [docs/pistes/flows.md](docs/pistes/flows.md).

## Pistes

- **Référentiel enrichi** avec la doc Microsoft (`_upstream/canvas-apps/references/` : dépannage Layout, GridLayout, Power Fx, erreurs YamlSyntax), si un besoin se confirme.
- **Rôles de sécurité** : rôles et privilèges par table, déclarés en YAML, sur le modèle de `pp tables`.
- **Tables, logique** : règles métier.
- Lointain : `pp doc` (Markdown depuis `tables/*.yaml` et les apps), composants PCF, plugins .NET, ressources web.
