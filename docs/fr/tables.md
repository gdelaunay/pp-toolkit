# Tables Dataverse (`pp tables`)

Décrire tables et colonnes dans des YAML versionnés (souvent écrits par un LLM à partir des specs fonctionnelles, puis relus), les créer ou les mettre à jour dans l'environnement de dev, directement dans la solution du projet, et récupérer dans ces YAML les modifications faites dans le maker.

## Utilisation

Specs dans `tables/*.yaml` à la racine du projet, au format de `reference/schemas/tables.schema.yaml` : noms de la Web API Dataverse, avec des raccourcis (libellés en texte, préfixe du publisher ajouté). Exemple complet : `templates/tables/exemple.yaml`, copié par `pp init` en `tables/_exemple.yaml`. Les fichiers dont le nom commence par `_` sont validés mais ignorés par `pp tables`.

```
pp tables                # plan : ce qui serait créé (+) ou modifié (~) dans l'environnement
pp tables push          # YAML → environnement, rattaché à la solution, puis publication
pp tables pull           # environnement → YAML (modifications faites dans le maker)
pp tables pull account   # génère la spec d'une table absente du YAML (tables/account.yaml)
pp tables erd            # diagramme entité-relation (Mermaid) dans tables/erd.md et erd.html, hors ligne
pp tables erd --open     # l'ouvre dans le navigateur (Mermaid chargé depuis un CDN)
pp tables erd --detailed # avec les colonnes, dans erd-detailed.md et .html (FK : lookup, UK : colonne d'une clé)
pp pull                  # ramène les tables (XML) dans solutions/, avec le reste de la solution
```

Règles d'écriture (pour un humain comme pour un LLM) :
- noms sans préfixe (`Projet`, pas `pptst_Projet`) ; une table d'un autre publisher se complète par `LogicalName`, comme une table standard ;
- `SchemaName` pour une table décrite dans le YAML, `LogicalName` pour compléter une table qui n'en vient pas (`account`, `contact`) ;
- une référence (`Targets` d'un lookup, `Target` d'une relation N:N, `GlobalOptionSet`, `KeyAttributes`) reprend le nom donné dans le YAML, ou le nom logique d'un élément existant (`account`) ;
- une propriété absente vaut son défaut (tableau des types) : le YAML décrit l'état complet de la table ;
- options d'un choix existant reconnues par leur libellé : pour en renommer une, donner sa `Value` (visible dans le maker) ;
- `pp tables` pour vérifier avant `pp tables push`.

## Cycle de travail

| Copie | Rôle |
|---|---|
| `tables/*.yaml` | Référence des tables, versionnée. Entrée de `push`, sortie de `pull` |
| Environnement de dev | Modifié par `push` ou dans le maker |
| `solutions/<solution>/` (XML) | Sortie de `pp pull`, comme le reste de la solution : jamais lue par `pp tables` |

- **Modifier une table** : modifier le YAML, `pp tables` pour relire le plan, `pp tables push`, puis commiter.
- **Après une modification dans le maker** : `pp tables pull`. Le plan signale les écarts et le rappelle.
- **Table créée dans le maker** (ou table standard à compléter) : `pp tables pull <table>` génère sa spec, à modifier ensuite comme les autres.
- **Autres environnements** (test, prod) : ils reçoivent les tables par l'import de la solution, comme les applications. `pp tables` ne vise que le dev.

Un écart entre le YAML et l'environnement peut venir des deux côtés ; rien ne permet de savoir lequel. `push` donne raison au YAML, `pull` à l'environnement.

## Pull : environnement → YAML

Le pull modifie les YAML sur place : commentaires, ordre et mise en forme sont gardés, seules les valeurs qui diffèrent changent.

- Valeur différente : remplacée. Valeur revenue au défaut : retirée (une valeur par défaut déjà écrite est gardée).
- Colonne, option, clé ou relation N:N ajoutée dans le maker : ajoutée en fin de liste. Seuls les éléments au préfixe du publisher sont pris en compte.
- Relation N:N : écrite sur la table qui la déclare déjà, sinon sur `Entity1` si cette table est dans le YAML, sinon sur l'autre.
- Table, colonne, option, clé ou relation N:N supprimée dans l'environnement : retirée du YAML (`-` dans l'affichage), après confirmation.
- Libellés : texte simple si seule la langue de base est renseignée, dictionnaire par langue sinon.
- Colonnes ignorées, avec un avertissement : types non gérés (client, propriétaire…), colonnes calculées et cumuls.
- La cascade `Merge` des lookups n'est pas récupérée : Dataverse impose `Cascade` vers certaines tables (`account`…).

Confirmation : un élément du YAML absent de l'environnement peut avoir été supprimé dans le maker, ou ajouté au YAML sans `push` ; rien ne permet de les distinguer. S'il y a des retraits, le pull les affiche et demande confirmation avant d'écrire (`--yes` pour s'en passer, obligatoire hors terminal). Le reste est écrit sans confirmation.

À l'inverse, `push` ne supprime rien dans l'environnement sans `--destructive` (voir [Mode destructif](#mode-destructif)) : supprimer une colonne détruit ses données.

## Langues

Un libellé s'écrit en texte simple (langue de base de l'organisation) ou par code de langue :

```yaml
DisplayName: { fr: Projet, en: Project }
```

Valable pour tous les libellés : tables, colonnes, descriptions, options, Oui / Non, choix globaux, clés. Seules les langues écrites sont comparées et modifiées : les autres langues de l'environnement sont gardées. Une langue non installée dans l'environnement bloque le plan.

| Code | LCID | Code | LCID | Code | LCID |
|---|---|---|---|---|---|
| `ar` arabe | 1025 | `fr` français | 1036 | `nl` néerlandais | 1043 |
| `bg` bulgare | 1026 | `fr-CA` français (Canada) | 3084 | `pl` polonais | 1045 |
| `ca` catalan | 1027 | `gl` galicien | 1110 | `pt` portugais | 2070 |
| `cs` tchèque | 1029 | `he` hébreu | 1037 | `pt-BR` portugais (Brésil) | 1046 |
| `da` danois | 1030 | `hi` hindi | 1081 | `ro` roumain | 1048 |
| `de` allemand | 1031 | `hr` croate | 1050 | `ru` russe | 1049 |
| `el` grec | 1032 | `hu` hongrois | 1038 | `sk` slovaque | 1051 |
| `en` anglais | 1033 | `id` indonésien | 1057 | `sl` slovène | 1060 |
| `en-GB` anglais (R.-U.) | 2057 | `it` italien | 1040 | `sr` serbe (latin) | 2074 |
| `es` espagnol | 3082 | `ja` japonais | 1041 | `sr-Cyrl` serbe (cyrillique) | 3098 |
| `et` estonien | 1061 | `kk` kazakh | 1087 | `sv` suédois | 1053 |
| `eu` basque | 1069 | `ko` coréen | 1042 | `th` thaï | 1054 |
| `fi` finnois | 1035 | `lt` lituanien | 1063 | `tr` turc | 1055 |
| | | `lv` letton | 1062 | `uk` ukrainien | 1058 |
| | | `ms` malais | 1086 | `vi` vietnamien | 1066 |
| | | `nb` norvégien | 1044 | `zh` chinois simplifié | 2052 |
| | | | | `zh-HK` / `zh-TW` chinois traditionnel | 3076 / 1028 |

Table dans `core/languages.mjs`. Un LCID écrit tel quel (`1036: Projet`) est aussi accepté.

## Conception

| Sujet | Choix |
|---|---|
| Outil | Web API metadata Dataverse (`/api/data/v9.2/EntityDefinitions`…), appelée en Node (`fetch`) |
| Authentification | Azure CLI : `az account get-access-token`, dans le tenant du profil pac |
| Entrée | Fichiers YAML dans `tables/`, validés par `reference/schemas/tables.schema.yaml` (validateur `tables-schema`) |
| Rattachement | Header `MSCRM.SolutionUniqueName` : tout est créé dans la solution de `pp.config.json` |
| Comportement | `push` : création, et modification non destructive (suppressions et changements de type avec `--destructive`). `pull` : alignement complet du YAML, suppressions comprises |

Prérequis du toolkit : `pac` et `az`. Les connexions manquantes sont proposées à la volée (`pac auth create`, `az login --allow-no-subscriptions --tenant <tenant pac>`).

On ne génère pas le XML de solution nous-mêmes (format verbeux et fragile) : `push` passe par la Web API, puis `pp pull` le récupère.

Code : `core/tables.mjs` (modèle, propriétés et défauts, plan), `core/tables-pull.mjs` (pull), `core/languages.mjs`.

## Commandes

- **`pp tables`** (ou `pp tables plan`) : valide les YAML, lit le publisher de la solution (préfixe, préfixe d'options), la langue de base et les langues installées, interroge l'environnement et affiche ce qui serait créé (`+`) ou modifié (`~`, avec l'ancienne et la nouvelle valeur).
  - Avertissements : écart non applicable (type, format, comportement de date, propriétaire, formule ou non, réglages d'image), réduction pouvant invalider des données (longueur, bornes, précision : appliquée quand même), option ou colonne personnalisée présente dans l'environnement mais absente du YAML, colonne standard décrite dans le YAML, index de clé en échec, relation N:N absente du YAML ou reliant d'autres tables que celles du YAML.
  - Erreurs bloquantes : table existante (`LogicalName`) introuvable, cible de lookup ou de relation N:N, ou choix global introuvable, langue inconnue ou non installée.
- **`pp tables push`** : même plan, confirmation (`--yes` pour s'en passer, obligatoire hors terminal), puis une ligne par élément avec sa durée, puis `PublishXml` des tables et choix touchés, puis régénération de ces tables dans les sources de données des canvas apps qui les utilisent. En cas d'échec, on s'arrête ; une relance ignore ce qui a déjà été fait.
- **`pp tables pull [table…]`** : voir plus haut. Affiche chaque changement du YAML, demande confirmation s'il y a des retraits, écrit les fichiers, puis les valide.

Ordre d'exécution de `push` : suppressions (`--destructive`) → choix globaux → tables (avec colonne nom principal) → colonnes → lookups (relations 1:N) → relations N:N → clés alternatives → modifications de l'existant.

## Modifications

Une propriété absente du YAML vaut son défaut : elle est comparée à ce défaut. Exception : un libellé ou une description absents ne sont jamais effacés.

| Élément | Modifiable | Signalé seulement |
|---|---|---|
| Table | `DisplayName`, `DisplayCollectionName`, `Description`, `IsAuditEnabled`, `ChangeTrackingEnabled`, `IsQuickCreateEnabled`, `EntityColor`, `HasNotes` et `HasActivities` (activation seulement) | `OwnershipType`, désactivation des notes ou activités |
| Colonne personnalisée (et nom principal) | `DisplayName`, `Description`, `RequiredLevel`, `IsAuditEnabled`, `MaxLength`, `AutoNumberFormat`, `MinValue`, `MaxValue`, `Precision`, `DefaultValue` (booléen), `DefaultFormValue` (choix) | type et colonne formule ou non (recréée avec `--destructive`), `FormatName`, `Format`, `DateTimeBehavior`, `PrecisionSource`, réglages des fichiers et images |
| Colonne standard (`contact.firstname`…) | rien | toute colonne décrite |
| Lookup | comme une colonne | `CascadeConfiguration` : appliquée à la création seulement, ni modifiée ni signalée ensuite (le pull la récupère) |
| Relation N:N | rien (création seulement) | tables reliées différentes de celles du YAML |
| Choix global | `DisplayName`, `Description`, options | options absentes du YAML |
| Options (choix local, global, Oui / Non) | ajout, libellé, description, couleur | options absentes du YAML (supprimées avec `--destructive`) |

Options : une option existante est reconnue par sa `Value` si elle est donnée dans le YAML (c'est ce qui permet de la renommer), sinon par son libellé. Une nouvelle option prend la prochaine valeur libre (plus haute valeur existante + 1). L'ordre du YAML ne compte pas : une option ajoutée au milieu de la liste ne décale rien. À la création d'un choix, les valeurs restent `<préfixe d'option> × 10000 + rang`.

## Mode destructif

`pp tables --destructive` (plan) et `pp tables push --destructive` alignent l'environnement sur le YAML, suppressions comprises, pour les tables du YAML et les éléments au préfixe du publisher :

- colonnes, lookups (par leur relation 1:N), relations N:N, clés et options absents du YAML : supprimés ;
- colonne dont le type, ou la nature formule / simple, diffère du YAML : supprimée puis recréée (sauf le nom principal, seulement signalé).

Les données des colonnes supprimées ou recréées sont perdues. Le plan les affiche (`-`), le push les rappelle avant la confirmation. Une table absente du YAML n'est jamais supprimée : cela se fait dans le maker. Dataverse refuse une suppression tant qu'un composant en dépend (formulaire, vue, formule, app) : son message arrête le push.

Sans `--destructive`, ces écarts sont des avertissements.

## Format YAML

Noms de propriétés et valeurs de la Web API (`EntityMetadata`, `*AttributeMetadata`, `OneToManyRelationshipMetadata`, `ManyToManyRelationshipMetadata`, `EntityKeyMetadata`, `OptionSetMetadata`, vérifiés dans le `$metadata` v9.2), avec des raccourcis développés par pp :

| Raccourci | Envoyé à l'API |
|---|---|
| `DisplayName: Projet` | `{ LocalizedLabels: [{ Label, LanguageCode: <langue de l'org> }] }` |
| `DisplayName: { fr: Projet, en: Project }` | un `LocalizedLabel` par langue |
| `SchemaName: Projet` | `pptst_Projet` (préfixe du publisher, sauf si déjà présent) |
| `AttributeType: String` | `@odata.type: Microsoft.Dynamics.CRM.StringAttributeMetadata` |
| `RequiredLevel`, `IsAuditEnabled`, `FormatName`, `DateTimeBehavior` en valeur simple | `{ Value: … }` |
| `Options: [A, B]` | `OptionSet` local, valeurs `<préfixe d'option>0000`, `0001`… |
| `GlobalOptionSet: Categorie` | liaison au choix global (du YAML ou existant) |
| `TrueOption` / `FalseOption` (Boolean) | `BooleanOptionSetMetadata` (défaut Oui/Non, ou Yes/No) |
| `AttributeType: Lookup` + `Targets` | relation 1:N générée (`RelationshipSchemaName` et `CascadeConfiguration` optionnels) |
| `ManyToMany: [{ Target: contact }]` | relation N:N, `Entity1` = la table, `Entity2` = la cible, table d'intersection du même nom (`SchemaName` optionnel) |
| `LogicalName: account` (au lieu de `SchemaName`) | table existante : on n'y ajoute que des colonnes, des clés et des relations N:N |
| `Formula: pptst_nom & "!"` | `SourceType: 3` + `FormulaDefinition` : colonne formule (Power Fx) |

Les références (`Targets`, `GlobalOptionSet`, `KeyAttributes`) visent d'abord un élément du YAML, par son nom sans préfixe ; sinon un nom logique existant.

Relations générées : nommées `<préfixe>_<table>_<colonne>_<cible>` (ex. `pptst_pptache_projet_ppprojet`), `RelationshipSchemaName` pour forcer un autre nom. Relations N:N : `<préfixe>_<table>_<cible>` (ex. `pptst_projet_contact`), `SchemaName` pour forcer un autre nom ; une relation existante est reconnue par son nom, quel que soit le côté qui la déclare.

Propriétés de niveau table : `DisplayCollectionName`, `Description`, `OwnershipType` (UserOwned, OrganizationOwned), `HasActivities`, `HasNotes`, `ChangeTrackingEnabled`, `IsAuditEnabled`, `IsQuickCreateEnabled`, `EntityColor` (tous à false ou vides par défaut), `PrimaryName` (obligatoire ; `RequiredLevel` par défaut ApplicationRequired, `MaxLength` 100), `Keys`, `ManyToMany`.

## Types de colonnes

| AttributeType | Options | Défauts |
|---|---|---|
| `String` | `MaxLength`, `FormatName` (Text, Email, Url, Phone, TextArea, TickerSymbol, Json, RichText), `AutoNumberFormat` (numérotation automatique, ex. `PRJ-{SEQNUM:5}`, `{DATETIMEUTC:yyyyMMdd}-{RANDSTRING:4}-{SEQNUM:3}` ; aussi sur `PrimaryName`) | 100, Text, aucune |
| `Memo` | `MaxLength`, `FormatName` | 2000, TextArea |
| `Integer` | `MinValue`, `MaxValue`, `Format` (None, Duration, TimeZone, Language, Locale) | bornes Int32, None |
| `Decimal` / `Double` | `MinValue`, `MaxValue`, `Precision` | ±100 milliards, 2 |
| `Money` | `MinValue`, `MaxValue`, `Precision`, `PrecisionSource` | précision de la devise, ou `Precision` si donné |
| `DateTime` | `Format` (DateOnly, DateAndTime), `DateTimeBehavior` (UserLocal, DateOnly, TimeZoneIndependent) | DateAndTime, UserLocal |
| `Boolean` | `TrueOption`, `FalseOption`, `DefaultValue` | Oui / Non, false |
| `Picklist` / `MultiSelectPicklist` | `Options` ou `GlobalOptionSet`, `DefaultFormValue` | aucune valeur par défaut |
| `Lookup` | `Targets` (une table), `RelationshipSchemaName`, `CascadeConfiguration` | Delete RemoveLink, le reste NoCascade |
| `File` | `MaxSizeInKB` | 32768 (32 Mo) |
| `Image` | `MaxSizeInKB`, `CanStoreFullImage`, `IsPrimaryImage` | 10240, false ; la première image de la table devient l'image principale |

Communs : `SchemaName`, `DisplayName`, `Description`, `RequiredLevel` (None, Recommended, ApplicationRequired ; défaut None), `IsAuditEnabled` (défaut true, false pour les lookups et colonnes formule), `Formula` (types `String`, `Integer`, `Decimal`, `Boolean`, `DateTime` ; texte limité à 4000 par Dataverse).

## Colonnes formule

`Formula` contient la formule Power Fx, modifiable ensuite comme toute propriété. Les colonnes formule sont créées après les autres colonnes et les lookups, qu'elles peuvent lire.

- **Validation locale** : par `pp tables plan` / `push`, avant tout envoi, pour les formules nouvelles ou modifiées (moteur `engine/fx/`, runtime .NET requis comme pour [powerfx.md](powerfx.md)). Une erreur bloque le plan. Colonnes typées d'après l'environnement et le YAML : table de la formule et tables liées (deux niveaux de lookup ; lookups polymorphes non typés). Règles de la doc Microsoft ([colonnes formule](https://learn.microsoft.com/power-apps/maker/data-platform/formula-columns), [types](https://learn.microsoft.com/power-apps/maker/data-platform/formula-column-data-types), [fonctions](https://learn.microsoft.com/power-platform/power-fx/formula-reference-formula-columns)) :
  - typage Power Fx (noms, types d'argument), type du résultat comparé à `AttributeType` (résultat Float refusé pour `Decimal`) ;
  - fonctions limitées à la liste de la doc ;
  - pas de nombre, de date, de choix ni de booléen converti en texte (`&`, interpolation, fonctions texte, `Text`) ; `Text(nombre)` sans format, format sur un texte, « . » ou « , » dans le format refusés ; `Text(Value(choix), "0")` permis ;
  - dates : heure locale de l'utilisateur seulement avec heure locale (comparaisons, `DateDiff`) ; pas d'argument StartOfWeek à `WeekNum` et `Weekday` ;
  - colonnes monétaires par `Decimal(colonne)`, sauf d'une table liée et `_base` (refusées) ; colonnes Email, TextArea, TickerSymbol, Url, Language, Duration, TimeZone refusées ;
  - 1 000 caractères, littéraux dans ±100 000 000 000, ni auto-référence ni référence circulaire (même table).

  Dataverse revalide au push : une erreur arrête le push sur cette colonne, avec son message. Test hors ligne : `node scripts/formula-columns-test.mjs`.
- **Forme stockée** : Dataverse accepte les noms d'affichage (`'Nom' & 'Client'.'Account Name'`) mais stocke les noms logiques, lookups par leur propriété de navigation (`pptst_nom & pptst_Client.name`). `push` signale une formule stockée sous une autre forme que celle du YAML : la reporter (ou `pp tables pull`), sinon le plan suivant verrait un écart. Écrire directement la forme stockée.
- Le type du résultat ne peut pas changer (refusé par Dataverse). Une colonne simple ne devient pas colonne formule, ni l'inverse (signalé seulement).
- `pull` récupère la formule ; une colonne formule sans formule (créée avant `Formula`) est ignorée, avec un message. Sans formule, la solution ne se réimporte plus (`Error while importing Formula fields`) : écrire `Formula` dans le YAML puis `pp tables push`.
- Dans la solution, les formules sont dans `Entities/<table>/Formulas/<table>-FormulaDefinitions.yaml`.

## Périmètre

- Fait : tables, colonnes des types ci-dessus (dont fichier, image et formule), choix locaux et globaux, lookups, relations N:N, clés alternatives, compléments de tables existantes, modifications non destructives, libellés multilingues, pull.
- Hors périmètre : réglages des relations N:N (menus associés, libellés), suppression de tables, formulaires et vues (voir [views-forms.md](views-forms.md)), colonnes calculées et cumuls.

## Points d'attention

- Création lente : de 1 à 45 s par élément (une table avec une quinzaine de colonnes : ~1 min 30).
- À la création d'une table, Dataverse ignore la longueur et le niveau requis du nom principal, `HasNotes` et `HasActivities` : `push` les applique juste après, par une relecture.
- Une table tout juste créée peut rester introuvable quelques secondes (« EntityMetadata … does not exist ») : `push` la relit toutes les 3 s, une minute au plus, avant de passer à ses colonnes.
- L'index d'une clé alternative est construit en tâche de fond : `push` rend la main avant ; un échec apparaît au `plan` suivant.
- `pull` : l'ordre des colonnes d'une clé n'est pas comparé (Dataverse les renvoie triées) ; une clé dont l'index est en cours de construction n'est pas relue ; un libellé de clé absent de l'environnement n'efface pas celui du YAML ; le YAML est validé avant d'être écrit.
- Tables standards complétées (`contact`…) : ajoutées à la solution sans leurs sous-composants, avec seulement les colonnes créées.
- Proxy d'entreprise qui inspecte le TLS : Node utilise aussi les certificats du système.
- Profil pac lu directement dans `%LOCALAPPDATA%\Microsoft\PowerAppsCLI\authprofiles_v2.json` (`pac auth who` peut prendre 30 s) ; format non documenté, repli sur `pac auth who` s'il change.
- Détails de l'API et pièges : `reference/docs/dataverse-web-api.md`.
