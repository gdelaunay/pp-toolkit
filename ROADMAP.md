# Roadmap

## État actuel

- Cycle complet pull → validate → pack → push / check opérationnel.
- Composants : canvas apps uniquement.
- Validateurs : `pa-yaml-schema` (syntaxe YAML + schéma officiel v3.0), `tables-schema` (specs de tables).
- Tables Dataverse : `pp tables` / `pp tables apply` crée tables, colonnes, choix locaux et globaux, lookups et clés depuis `tables/*.yaml` (Web API + jeton `az`). Conception : `docs/tables-dataverse.md`.
- Connexions : profil pac et session az vérifiés, login proposé s'il manque.
- Démarrage d'un projet : sous-module `.pp/` puis `pp init` interactif (profil, env, solution, `.zed/`, `.gitignore`).
- Le repo sert aussi de projet de test (`pp.config.json`, `solutions/`, `apps/` ignorés par Git).

## Prochaines étapes

- **Tables v1.2** : modifications non destructives d'éléments existants (libellés, descriptions, longueurs, bornes, niveau requis, ajout d'options à un choix : options existantes reconnues par leur libellé, nouvelle option à la prochaine valeur libre, l'ordre du YAML ne compte plus) ; colonnes fichier et image ; colonnes formule créées sans formule (à vérifier : l'API l'accepte-t-elle ?). Toujours aucun changement de type ni suppression.
- **Tables v1.3** : libellés multilingues, en gardant le raccourci texte simple pour la langue de base.
- **Tables v1.5** : relations N:N.
- **Autres composants** : flows, PCF. Les sources déjà lisibles (flows en JSON, tables en XML) ne demandent que des validateurs.

## En suspens

- **Éditeurs (publishers)** : `pp init` demande nom et préfixe en texte libre. À gérer : lister ceux de l'environnement, en choisir un, ou en créer un.

## Pistes

- **Validateur Power Fx** via le moteur open source Microsoft (.NET), lancé depuis un `index.mjs` qui renvoie des diagnostics JSON.
- **Parseurs partagés** entre validateurs (Power Fx, expressions Power Automate), quand plusieurs en auront besoin.
- **Composants modèles** réutilisables (futur `templates/components/`).
- **Référentiel enrichi** avec la doc Microsoft, utilisable par les devs comme par l'IA. Base : `_upstream/canvas-apps/references/` (ControlGuide : enums, propriétés divergentes, versions ; dépannage Layout, GridLayout, Power Fx ; table d'erreurs de YamlSyntax). Manque la liste des propriétés par contrôle.
- **Validateur QA pa.yaml** : règles mécaniques de `QAChecks.md` (checks 2 à 31) que le compilateur ne voit pas (`=` manquant, enum nu, `Variant` absent, `FillPortions`, `AccessibleLabel`…).
- **Formulaires et vues** des tables : y placer les colonnes créées par `pp tables`.
- **`pp fx`** : tests de formules Power Fx hors app via `pac power-fx run`.
- **`pp release`** : version, pack managed, import avec un fichier de settings par environnement (`pac solution create-settings`).
- Écarté : le serveur MCP `canvas-authoring` (dépend d'une session Studio ouverte).
- **Raccourcis Zed** : pas de boutons possibles dans la barre d'outils ; documenter des bindings `task::Spawn` dans le `keymap.json` utilisateur.
