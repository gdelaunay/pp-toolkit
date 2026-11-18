# Données Dataverse (`pp data`)

Écrire des enregistrements dans des fichiers versionnés (données de référence, jeux de test, souvent générés par un LLM à partir des specs), les créer ou les mettre à jour dans un environnement, et récupérer l'existant pour l'inspecter ou en faire un jeu de données.

## Utilisation

Données dans `data/*.yaml` (ou `data/*.csv`) à la racine du projet, un fichier par table, au format de `reference/schemas/data.schema.yaml`. Exemple : `templates/data/exemple.yaml`, copié par `pp init` en `data/_exemple.yaml`. Les fichiers dont le nom commence par `_` sont validés mais ignorés par `pp data`.

```
pp data [fichier…]           # plan : enregistrements qui seraient créés (+) ou modifiés (~)
pp data push [fichier…]      # fichiers → environnement (upsert)
pp data pull <table> [--filter <odata>] [--top N] [--columns a,b] [--csv]   # environnement → data/<table>.yaml (ou .csv)
pp data query <table> [--filter <odata>] [--top N] [--columns a,b]          # affiche les enregistrements, sans rien écrire
```

`--env` choisit l'environnement (défaut : dev) : contrairement aux tables, les données ne voyagent pas avec la solution, `push` peut viser un environnement de test.

Règles d'écriture (pour un humain comme pour un LLM) :
- tables et colonnes nommées comme dans `tables/*.yaml` (sans préfixe : `Projet`, `Code`), ou par leur nom logique pour ce qui n'en vient pas (`account`, `name`) ;
- une colonne absente n'est pas touchée : contrairement à `tables/*.yaml`, un fichier de données ne décrit pas l'état complet de l'enregistrement. `null` vide la colonne ;
- choix par leur libellé, lookups par la clé de l'enregistrement cible : pas de GUID à recopier ;
- `pp data` pour vérifier avant `pp data push`.

## Cycle de travail

| Copie | Rôle |
|---|---|
| `data/*.yaml`, `data/*.csv` | Jeux de données, versionnés. Entrée de `push`, sortie de `pull` |
| Environnement (dev, test) | Modifié par `push`, par les apps ou dans le maker |

- **Données de référence ou de test** : écrire le fichier, `pp data` pour relire le plan, `pp data push`.
- **Partir de l'existant** : `pp data pull <table> --filter …` écrit le fichier, à retoucher puis appliquer ailleurs.
- **Déboguer** : `pp data query <table> --filter …` affiche les enregistrements dans le terminal.

`push` est idempotent : relancé, il ne change que ce qui diffère. Il ne supprime rien sans `--destructive`.

- **Réinitialiser un jeu de test** : `pp data push --destructive` supprime en plus les enregistrements absents des fichiers (voir [Mode destructif](#mode-destructif)).

## Format YAML

```yaml
# data/Projet.yaml
Table: Projet            # facultatif : nom du fichier par défaut
Key: [Code]              # facultatif : voir « Identification »
Records:
  - Nom: Refonte du site
    Code: PRJ-001
    Statut: Actif                    # choix : libellé
    Tags: [Interne, Urgent]          # choix multiple
    DateDebut: 2026-11-01
    Budget: 15000
    Client: { accountnumber: C-042 } # lookup : clé de la cible
  - Nom: Migration
    Code: PRJ-002
    Client: Contoso                  # lookup : nom principal de la cible
    ManyToMany:
      contact: [{ emailaddress1: anne@contoso.fr }]
```

Schéma : `reference/schemas/data.schema.yaml` (associé à `data/*.yaml` dans Zed).

### Valeurs par type

| AttributeType | Valeur | Exemple |
|---|---|---|
| `String`, `Memo` | texte | `Code: PRJ-001` |
| `Integer`, `Decimal`, `Double`, `Money` | nombre | `Budget: 15000` |
| `DateTime` | date ISO ; heure en UTC si aucun fuseau n'est donné | `2026-11-01`, `2026-11-01T09:00:00+01:00` |
| `Boolean` | `true` / `false`, ou libellé de l'option | `Actif: true` |
| `Picklist`, `Status`, `State` | libellé (langue de base) ou valeur | `Statut: Actif`, `Statut: 100000001` |
| `MultiSelectPicklist` | liste de libellés ou de valeurs | `Tags: [Interne, Urgent]` |
| `Lookup` | clé de la cible (`{ colonne: valeur, … }`), nom principal (texte) ou GUID | `Client: { accountnumber: C-042 }` |

`ManyToMany` : par relation (nom de la cible, ou `SchemaName` de la relation dans `tables/*.yaml`), liste d'enregistrements cibles désignés comme un lookup. `push` ajoute les associations manquantes et n'en retire aucune.

`Id` (GUID) fixe la clé primaire à la création : mêmes identifiants d'un environnement à l'autre.

### Identification

Un enregistrement existant est retrouvé, dans l'ordre :

1. par `Id` s'il est donné ;
2. par les colonnes de `Key` : celles d'une clé alternative ou n'importe quelles autres (erreur si plusieurs enregistrements correspondent) ;
3. sans `Key` : par la clé alternative de la table si elle en a une seule, sinon par le nom principal.

Les colonnes de la clé doivent être renseignées dans chaque enregistrement. Deux enregistrements d'un même fichier ne peuvent pas avoir la même clé.

Un lookup se résout de la même façon : `{ colonnes }` comme `Key`, texte comme nom principal. La cible peut être créée par le même `push` (autre fichier ou même fichier).

## CSV

Format de l'[import et de l'export natifs](https://learn.microsoft.com/power-apps/maker/data-platform/data-platform-import-export) du maker (Tables → Export data / Import data from Excel) : un fichier exporté par le maker se pousse tel quel, un fichier écrit par `pp data pull --csv` s'importe dans le maker.

- table = nom du fichier : nom du jeu d'entités comme dans l'export (`pptst_projets.csv`), ou nom de la table (`Projet.csv`) ; identification par défaut (pas de `Key`) ;
- ligne d'en-tête = noms logiques des colonnes (les noms de `tables/*.yaml` sont aussi acceptés) ;
- colonne `<table>id` (clé primaire, comme dans l'export) : GUID, équivalent d'`Id` ;
- lookup : GUID (comme l'export), valeur de la clé alternative de la cible (une seule colonne) ou nom principal ;
- choix par valeur (comme l'export) ou libellé, booléens `True` / `False` (ou libellé) ; choix multiple séparé par `;` (absent de l'export natif) ;
- dates : `2026-11-01`, date-heure en UTC au format de l'export (`2026-12-15 16:00:00.0000000`) ou ISO ;
- colonnes de l'export non modifiables (`createdon`, `versionnumber`, colonnes formule, `<colonne>_base`…) ou non gérées (fichier, image, `ownerid`…) ignorées, avec un avertissement ; de même pour `statecode` à la création d'un enregistrement (modifiable ensuite seulement) ;
- cellule vide = colonne non touchée, `null` = colonne vidée ;
- UTF-8 (BOM accepté), séparateur `,` (`;` accepté, détecté sur l'en-tête), cellules entre guillemets ou non.

Pas de `ManyToMany` en CSV.

## Plan et push

Le plan lit la définition des tables (colonnes, types, options, clés, propriétés de navigation), relit les enregistrements visés et les cibles des lookups, puis affiche :

```
pptst_projet (data/Projet.yaml)
  + PRJ-003  pptst_nom, pptst_code, pptst_statut, pptst_client
  ~ PRJ-001  pptst_statut : Brouillon → Actif ; pptst_budget : 12000 → 15000 ; pptst_client : Contoso → Fabrikam
  + PRJ-002  N:N pptst_projet_contact → anne@contoso.fr
  = 14 inchangé(s)
```

- Seules les colonnes écrites sont comparées.
- Erreurs bloquantes : table ou colonne inconnue, valeur du mauvais type, libellé de choix inconnu, cible de lookup introuvable ou ambiguë, clé en double, colonne non modifiable (formule, calculée, système).
- `push` : même plan, confirmation avec l'environnement visé (`--yes` pour s'en passer, obligatoire hors terminal ; refusé hors de `dev` s'il y a des suppressions), puis écriture (8 requêtes à la fois). En cas d'échec, on s'arrête avec le message de Dataverse ; une relance reprend là où ça s'est arrêté (upsert).

Ordre : tables triées d'après leurs lookups (cibles d'abord) ; en cas de cycle (lookup vers la même table, ou deux tables qui se référencent), les lookups concernés sont posés dans une seconde passe. Relations N:N en dernier.

### Mode destructif

`pp data --destructive` (plan) et `pp data push --destructive` :

- suppriment les enregistrements des tables visées absents des fichiers : toute la table, pas seulement ceux d'un filtre. Une table répartie sur plusieurs fichiers (YAML et CSV) garde les enregistrements de tous ses fichiers visés ;
- retirent les associations N:N absentes de `ManyToMany`, pour les relations que l'enregistrement déclare.

Le plan affiche les enregistrements supprimés (`-`, par leur clé), le push rappelle leur nombre et l'environnement avant la confirmation. Les suppressions passent en premier, tables qui référencent d'abord. Les cascades de Dataverse s'appliquent (enregistrements liés supprimés ou détachés selon la relation) ; un enregistrement déjà supprimé par une cascade est ignoré.

## Pull et query

- **`pp data pull <table>`** : écrit `data/<table>.yaml`, ou `data/<table>.csv` avec `--csv` ou si un CSV de la table existe déjà (sous le nom de la table ou celui de l'export). CSV au format de l'export natif (clé primaire en première colonne, choix en valeurs, `True` / `False`, dates-heures de l'export), sauf les lookups, écrits par la valeur qui désigne leur cible plutôt que par GUID : le fichier reste valable dans un autre environnement. Contenu : nom principal et colonnes personnalisées (celles du publisher de la solution s'il y en a : une table standard porte aussi celles d'autres solutions), choix en libellés, lookups par la clé alternative de la cible ou son nom principal, dates DateOnly sans heure ; colonnes système, formule et calculées omises. YAML existant : `Records` est remplacé, l'en-tête (`Table`, `Key`, commentaires) est gardé ; CSV existant : réécrit en entier. Sans confirmation : les enregistrements ajoutés ou modifiés à la main dans le fichier sont perdus, committer avant. Ni `Id` ni relations N:N : les enregistrements sont désignés par leur clé. `--columns a,b` restreint les colonnes.
- **`pp data query <table>`** : mêmes options, affichage en tableau dans le terminal (20 lignes par défaut).

`--filter` : filtre OData, noms logiques (`pptst_code eq 'PRJ-001'`). `--top` : nombre maximal d'enregistrements (`pull` : tous par défaut, en paginant).

## Validation

Le validateur `data-schema` vérifie sans connexion :

- le schéma des YAML, l'en-tête des CSV (colonnes nommées et uniques, pas de cellules en trop) ;
- pour une table décrite dans `tables/*.yaml` : type des valeurs des colonnes décrites, libellés des choix, clés en double.

Le reste (colonnes inconnues, tables qui ne viennent pas de `tables/*.yaml`, cibles des lookups) est vérifié par le plan, d'après l'environnement. Une erreur bloque `pp data`, comme `pack`, `push` et `check`.

## Conception

| Sujet | Choix |
|---|---|
| Outil | Web API Dataverse (`/api/data/v9.2/`), `core/dataverse.mjs` |
| Authentification | Azure CLI, comme `pp tables` |
| Upsert | enregistrements existants retrouvés par `$filter` au plan, puis `PATCH <set>(<id>)` ; GUID généré pour un nouvel enregistrement, ce qui permet de poser les lookups vers lui |
| Lookups | `<navigation>@odata.bind: /<set>(<id>)` |
| N:N | `POST <set>(<id>)/<relation>/$ref` |
| Écriture | 8 requêtes en parallèle, sans transaction |
| Métadonnées | `EntityDefinitions` : colonnes (type, `IsValidForCreate` / `IsValidForUpdate`), options, clés, propriétés de navigation des lookups et des relations N:N |

Code : `core/data.mjs` (lecture YAML/CSV, résolution, plan, push), `core/data-pull.mjs` (pull, query), `cli/commands/data.mjs`, `validators/data-schema/`. Test hors ligne : `node scripts/data-test.mjs`.

## Périmètre

- Fait : création, mise à jour et suppression (`--destructive`), types ci-dessus, lookups (dont vers la même table) et N:N par clé, YAML et CSV, pull, query, plusieurs environnements.
- Hors périmètre : colonnes fichier et image, lookups polymorphes (client, propriétaire, regarding), activités et notes, propriétaire des enregistrements.

## Points d'attention

- `pp data pull` écrit des enregistrements de l'environnement dans le dépôt : c'est le seul chemin par lequel des données de client entrent dans Git. Relire avant de committer.
- Les flows et plugins de l'environnement se déclenchent sur chaque écriture, comme dans une app.
- Nom principal non unique : un lookup ou une identification par nom échoue s'il correspond à plusieurs enregistrements ; donner une clé.
- Dates : une colonne `UserLocal` stocke de l'UTC ; `2026-11-01` sans heure vaut minuit UTC. Le pull écrit l'heure en UTC (`2026-12-15T16:00:00Z`).
- CSV exporté par le maker : ses lookups sont des GUID, valables seulement dans l'environnement d'origine. Pour un autre environnement, `pp data pull --csv` écrit les lookups par clé ou nom principal.
