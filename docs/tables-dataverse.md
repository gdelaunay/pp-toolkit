# Création de tables Dataverse depuis des specs YAML

## Objectif

Décrire tables et colonnes dans un YAML versionné (souvent écrit par un LLM à partir des specs fonctionnelles, puis relu), et les créer dans l'environnement, directement dans la solution du projet.

## Choix

| Sujet | Choix |
|---|---|
| Outil | Web API metadata Dataverse (`/api/data/v9.2/EntityDefinitions`…), appelée en Node (`fetch`) |
| Authentification | Azure CLI : `az account get-access-token --resource https://<org>.crm.dynamics.com` |
| Entrée | Fichiers YAML dans `tables/`, validés par un schéma JSON (même mécanisme que `validators/`) |
| Rattachement | Header `MSCRM.SolutionUniqueName` : tout est créé dans la solution de `pp.config.json` |
| Comportement | Création / ajout seulement : jamais de modification ni de suppression |

Prérequis du toolkit : `pac` et `az` (connecté via `az login`).

## Flux

```
tables/*.yaml  →  pp tables plan   →  pp tables apply  →  pp pull
   (specs)        (diff vs env)        (création + publish)  (récupère le XML dans solutions/)
```

Le YAML n'est pas un dossier de travail intermédiaire : c'est la source de vérité des tables. `apply` crée directement dans l'environnement, puis `pull` ramène la solution comme aujourd'hui.

## Commandes

- **`pp tables plan`** : lit les YAML, valide, interroge l'environnement (`GET EntityDefinitions`, `Attributes`) et affiche ce qui serait créé. Les écarts non applicables (type ou longueur changés, élément présent dans l'env mais absent du YAML) sont signalés en avertissement.
- **`pp tables apply`** : exécute le plan, avec progression lisible (une ligne par élément, durée), puis `PublishXml` sur les tables touchées. Relançable sans casse.

Ordre d'exécution : choix globaux → tables (avec colonne primaire) → colonnes → lookups (relations 1:N).

## Format YAML

Noms de propriétés et valeurs de la Web API Dataverse (`EntityMetadata`, `*AttributeMetadata`), avec quelques raccourcis que le toolkit développe avant l'envoi :

- **Libellés** : `DisplayName: Projet` → `{ LocalizedLabels: [{ Label, LanguageCode: 1036 }] }` (langue configurable).
- **Préfixe** : `SchemaName` sans préfixe, celui du publisher de la solution est ajouté.
- **Type** : `Type: String` au lieu de `@odata.type: Microsoft.Dynamics.CRM.StringAttributeMetadata`.
- **Niveau requis** : `RequiredLevel: Recommended` → `{ Value: Recommended }`.
- **Choix** : `Options: [Brouillon, Actif, Clos]` → `OptionSet` avec valeurs générées (préfixe d'option du publisher).
- **Lookup** : `Type: Lookup` + `Target` → `OneToManyRelationshipDefinition` (nom de relation généré).

Toute autre propriété Dataverse reconnue par le schéma est transmise telle quelle.

```yaml
Tables:
  - SchemaName: Projet              # → <prefix>_Projet
    DisplayName: Projet
    DisplayCollectionName: Projets
    OwnershipType: UserOwned
    PrimaryName: { SchemaName: Nom, DisplayName: Nom, MaxLength: 200 }
    Columns:
      - { SchemaName: DateDebut, Type: DateTime, DisplayName: Date de début, Format: DateOnly, DateTimeBehavior: DateOnly }
      - { SchemaName: Budget, Type: Money, DisplayName: Budget, Precision: 2 }
      - { SchemaName: Statut, Type: Picklist, DisplayName: Statut, Options: [Brouillon, Actif, Clos] }
      - { SchemaName: Client, Type: Lookup, DisplayName: Client, Target: account, RequiredLevel: Recommended }

GlobalOptionSets:                   # v1.1
  - { Name: Categorie, DisplayName: Catégorie, Options: [Interne, Externe] }
```

## Le schéma

Schéma JSON du format ci-dessus (`reference/schemas/`), utilisé par un validateur comme `pa-yaml-schema`. Il sert aussi de doc à fournir au LLM qui écrit le YAML.

Les propriétés et leurs valeurs autorisées sont reprises du document `$metadata` de la Web API (source officielle), pour les seuls types supportés ; on élargit type par type.

Types v1 : `String`, `Memo`, `Integer`, `Decimal`, `Money`, `DateTime`, `Boolean`, `Picklist` (choix local), `Lookup`.

## Périmètre

- **v1** : tables, colonnes des types ci-dessus avec choix locaux, lookups, `plan` / `apply`.
- **v1.1** (juste après) : choix globaux, clés alternatives.
- Hors périmètre : relations N:N, modifications et suppressions, formulaires et vues.

## Points de vigilance

- Création de métadonnées lente (plusieurs secondes par table) : progression indispensable.
- Divergence YAML / modifications faites dans le maker : détectée par `plan`, jamais corrigée automatiquement.
- Jeton `az` expiré ou utilisateur non connecté : message clair invitant à `az login`.
