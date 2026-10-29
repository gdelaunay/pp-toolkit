# Roadmap

## État actuel

- Cycle pull → validate → pack → push / check.
- Canvas apps : validation sans Studio, `pp apps new` / `add-table` / `sync`, index des contrôles ([docs/canvas.md](docs/canvas.md)).
- Bibliothèques de composants : `pp libraries new`, mise à jour des apps qui les importent ([docs/canvas.md](docs/canvas.md#bibliothèques-de-composants)).
- Tests Test Studio : `pp apps tests` ([docs/tests.md](docs/tests.md)).
- Tables Dataverse : `pp tables`, diagramme `pp tables erd` ([docs/tables.md](docs/tables.md)).
- Vues et formulaires : `pp views`, `pp forms` ([docs/views-forms.md](docs/views-forms.md)).
- Données Dataverse : `pp data` ([docs/data.md](docs/data.md)).
- Références de connexion : `pp connections` ([docs/connections.md](docs/connections.md)).
- Variables d'environnement : `pp variables` ([docs/variables.md](docs/variables.md)).
- Projet : `pp init`, `pp status`.
- Le repo sert aussi de projet de test.

## Power Automate

Les flows sont extraits en JSON par `pp pull` : il ne manque que des validateurs.

- **Création de flows** (`pp flows new <Nom>`) : depuis des modèles (`templates/flows/` : déclencheur manuel, planifié, sur une table Dataverse), JSON écrit dans `Workflows/` de la solution et déclaré dans `customizations.xml`, puis `pp push`. Références de connexion : `pp connections` ; reste à vérifier que celles utilisées par un flow existent dans `connections.yaml`, et à activer le flow après l'import.

## Pistes

- **Référentiel enrichi** avec la doc Microsoft (`_upstream/canvas-apps/references/` : dépannage Layout, GridLayout, Power Fx, erreurs YamlSyntax), si un besoin se confirme.
- **Apps model-driven** basiques : tables, vues et formulaires (`pp views`, `pp forms`) à inclure, sitemap généré.
- **`pp views pull`, `pp forms pull`** : récupérer dans le YAML les vues et formulaires modifiés dans le maker.
- **Rôles de sécurité** : rôles et privilèges par table, déclarés en YAML, sur le modèle de `pp tables`.
- **Tables, logique** : règles métier.
- Lointain : `pp doc` (Markdown depuis `tables/*.yaml` et les apps), composants PCF, plugins .NET, ressources web.
