# Roadmap

## État actuel

- Cycle pull → validate → pack → push / check.
- Canvas apps : validation sans Studio, `pp apps new` / `add-table` / `sync`, index des contrôles ([docs/canvas.md](docs/canvas.md)).
- Bibliothèques de composants : `pp libraries new`, mise à jour des apps qui les importent ([docs/canvas.md](docs/canvas.md#bibliothèques-de-composants)).
- Tests Test Studio : `pp apps tests`, exécution locale `pp apps tests run` ([docs/tests.md](docs/tests.md)).
- Tables Dataverse : `pp tables`, diagramme `pp tables erd` ([docs/tables.md](docs/tables.md)).
- Vues et formulaires : `pp views`, `pp forms`, dans les deux sens ([docs/views-forms.md](docs/views-forms.md)).
- Apps model-driven : `pp mda` ([docs/model-apps.md](docs/model-apps.md)).
- Données Dataverse : `pp data` ([docs/data.md](docs/data.md)).
- Références de connexion : `pp connections` ([docs/connections.md](docs/connections.md)).
- Variables d'environnement : `pp variables` ([docs/variables.md](docs/variables.md)).
- Flows Power Automate : `pp flows` (création, activation, fiches de connecteurs), validation du JSON et des opérations de connecteur ([docs/flows.md](docs/flows.md)).
- Projet : `pp init`, `pp status`.
- Le repo sert aussi de projet de test.

## Test runtime : à compléter

Exécution locale des tests ([docs/powerfx.md](docs/powerfx.md#exécution-locale)) ; reste à couvrir :

- **Données de test** : lignes chargées dans les tables (`tests/data/<Table>.json`), colonnes Dataverse (choix, lookups, relations, clés pour `Patch`), pour vérifier galeries et formulaires sur de vraies tables (aujourd'hui des collections seulement).
- **Composants** : propriétés d'entrée et de sortie, fonctions (`OutputFunction`, `Action`, `Event`).
- **Timers**.
- **Validation des formulaires** : `Valid` des cartes et du formulaire (aujourd'hui toujours vrai).
- **Galeries imbriquées** : `ThisItem` de la galerie extérieure dans les `Items` de l'intérieure.
- **`App.ActiveScreen`**, connecteurs et Dataverse réel.
- Runtime complet (serveur, recalcul, rendu) : dépôt `pp-runtimes/canvas`.

## Plugins .NET

- **`pp plugins`** : plugins simples (une classe, des étapes déclarées en YAML), build, enregistrement de l'assembly et des étapes dans la solution.

## Pistes

- **Référentiel enrichi** avec la doc Microsoft (`_upstream/canvas-apps/references/` : dépannage Layout, GridLayout, Power Fx, erreurs YamlSyntax), si un besoin se confirme.
- **Rôles de sécurité** : rôles et privilèges par table, déclarés en YAML, sur le modèle de `pp tables`.
- **Tables, logique** : règles métier.
- **Lint transverse** : références cassées entre modules (colonne supprimée de `tables/` mais utilisée dans une vue, un formulaire, une formule Power Fx ou un flow).
- **Templates de solution** : `pp init --template <nom>` démarre d'une base (table, MDA, canvas, flow).
- **Partage** : une commande pour partager tout ce qui est partageable de la solution (canvas apps, flows, connexions…) avec un utilisateur ou un groupe.
- **Déploiement** : lancer le pipeline Power Platform de la solution, ou au moins ouvrir sa page.
- **CI** : `pp validate` et `pp check` à chaque PR.
- **Flows** : YAML d'écriture compilé vers le JSON (si le JSON s'avère pénible), `pp flows run --dry` sur des entrées fictives, complétion dans Zed.
- Lointain : `pp doc` (Markdown depuis `tables/*.yaml` et les apps), composants PCF, ressources web.
