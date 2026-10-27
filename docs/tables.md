# Tables Dataverse (`pp tables`)

Décrire tables et colonnes dans des YAML versionnés (souvent écrits par un LLM à partir des specs fonctionnelles, puis relus), et les créer ou les mettre à jour dans l'environnement de dev, directement dans la solution du projet.

## Utilisation

Specs dans `tables/*.yaml` à la racine du projet, au format de `reference/schemas/tables.schema.yaml` : noms de la Web API Dataverse, avec des raccourcis (libellés en texte, préfixe du publisher ajouté). Exemple complet : `templates/tables/exemple.yaml`.

```
pp tables          # plan : ce qui serait créé (+) ou modifié (~), écarts avec l'existant
pp tables apply    # application dans l'environnement, rattachée à la solution, puis publication
pp pull            # ramène les tables (XML) dans solutions/
```

Règles d'écriture (pour un humain comme pour un LLM) :
- noms sans préfixe (`Projet`, pas `pptst_Projet`) ;
- `SchemaName` pour une table décrite dans le YAML, `LogicalName` pour compléter une table qui n'en vient pas (`account`, `contact`, table créée dans le maker) ;
- une référence (`Targets` d'un lookup, `GlobalOptionSet`, `KeyAttributes`) reprend le nom donné dans le YAML, ou le nom logique d'un élément existant (`account`) ;
- options d'un choix existant reconnues par leur libellé : pour en renommer une, donner sa `Value` (visible dans le maker) ;
- `pp tables` pour vérifier avant `pp tables apply`.

## YAML, environnement et XML de solution

Trois copies des tables, chacune avec son rôle :

| Copie | Rôle |
|---|---|
| `tables/*.yaml` | Source de vérité, écrite à la main. Seule entrée de `pp tables` |
| Environnement de dev | Ce que `apply` crée ou modifie |
| `solutions/<solution>/` (XML) | Sortie de `pp pull`, comme le reste de la solution : jamais relue par `pp tables` |

Après `apply` puis `pull`, les trois concordent. Rien ne les resynchronise ensuite automatiquement :
- une modification faite dans le maker apparaît dans le XML au `pull` suivant, et comme écart au `pp tables` suivant ; `apply` la ramène à la valeur du YAML pour les propriétés modifiables, sinon un avertissement reste affiché. Pour la garder, il faut la reporter dans le YAML ;
- le YAML n'est jamais généré depuis l'environnement ni depuis le XML.

Les autres environnements (test, prod) reçoivent les tables par l'import de la solution, comme les applications : `pp tables` ne vise que le dev.

## Conception

| Sujet | Choix |
|---|---|
| Outil | Web API metadata Dataverse (`/api/data/v9.2/EntityDefinitions`…), appelée en Node (`fetch`) |
| Authentification | Azure CLI : `az account get-access-token`, dans le tenant du profil pac |
| Entrée | Fichiers YAML dans `tables/`, validés par `reference/schemas/tables.schema.yaml` (validateur `tables-schema`) |
| Rattachement | Header `MSCRM.SolutionUniqueName` : tout est créé dans la solution de `pp.config.json` |
| Comportement | Création, et modification non destructive de l'existant : jamais de changement de type ni de suppression |

Prérequis du toolkit : `pac` et `az`. Les connexions manquantes sont proposées à la volée (`pac auth create`, `az login --allow-no-subscriptions --tenant <tenant pac>`).

## Flux

```
tables/*.yaml  →  pp tables        →  pp tables apply      →  pp pull
   (specs)        (plan : diff env)    (création, modification   (XML des tables dans solutions/)
                                        + publish)
```

On ne génère pas le XML de solution nous-mêmes (format verbeux et fragile) : `apply` passe par la Web API, puis `pull` le récupère.

## Commandes

- **`pp tables`** (ou `pp tables plan`) : valide les YAML, lit le publisher de la solution (préfixe, préfixe d'options) et la langue de l'organisation, interroge l'environnement et affiche ce qui serait créé (`+`) ou modifié (`~`, avec l'ancienne et la nouvelle valeur).
  - Avertissements : écart non applicable (type, format, comportement de date, propriétaire, formule ou non), réduction pouvant invalider des données (longueur, bornes, précision : appliquée quand même), option ou colonne personnalisée présente dans l'environnement mais absente du YAML, colonne standard décrite dans le YAML, index de clé en échec.
  - Erreurs bloquantes : table existante (`LogicalName`) introuvable, cible de lookup ou choix global introuvable.
- **`pp tables apply`** : même plan, confirmation (`--yes` pour s'en passer, obligatoire hors terminal), puis création avec une ligne par élément et sa durée, puis `PublishXml` des tables et choix touchés. En cas d'échec, on s'arrête ; une relance ignore ce qui a déjà été créé.

Ordre d'exécution : choix globaux → tables (avec colonne nom principal) → colonnes → lookups (relations 1:N) → clés alternatives → modifications de l'existant.

## Modifications

Seules les propriétés écrites dans le YAML sont comparées : une propriété absente garde sa valeur actuelle (pas de retour au défaut).

| Élément | Modifiable | Signalé seulement |
|---|---|---|
| Table | `DisplayName`, `DisplayCollectionName`, `Description`, `IsAuditEnabled`, `ChangeTrackingEnabled`, `IsQuickCreateEnabled`, `EntityColor`, `HasNotes` et `HasActivities` (activation seulement) | `OwnershipType`, désactivation des notes ou activités |
| Colonne personnalisée (et nom principal) | `DisplayName`, `Description`, `RequiredLevel`, `IsAuditEnabled`, `MaxLength`, `MinValue`, `MaxValue`, `Precision` | type, `FormatName`, `Format`, `DateTimeBehavior`, `PrecisionSource`, colonne formule ou non |
| Colonne standard (`contact.firstname`…) | rien | toute colonne décrite |
| Choix global | `DisplayName`, `Description`, options | options absentes du YAML |
| Options (choix local, global, Oui / Non) | ajout, libellé, description, couleur | options absentes du YAML (jamais supprimées) |

Options : une option existante est reconnue par sa `Value` si elle est donnée dans le YAML (c'est ce qui permet de la renommer), sinon par son libellé. Une nouvelle option prend la prochaine valeur libre (plus haute valeur existante + 1). L'ordre du YAML ne compte pas : une option ajoutée au milieu de la liste ne décale rien. À la création d'un choix, les valeurs restent `<préfixe d'option> × 10000 + rang`.

## Format YAML

Noms de propriétés et valeurs de la Web API (`EntityMetadata`, `*AttributeMetadata`, `OneToManyRelationshipMetadata`, `EntityKeyMetadata`, `OptionSetMetadata`, vérifiés dans le `$metadata` v9.2), avec des raccourcis développés par pp :

| Raccourci | Envoyé à l'API |
|---|---|
| `DisplayName: Projet` | `{ LocalizedLabels: [{ Label, LanguageCode: <langue de l'org> }] }` |
| `SchemaName: Projet` | `pptst_Projet` (préfixe du publisher, sauf si déjà présent) |
| `AttributeType: String` | `@odata.type: Microsoft.Dynamics.CRM.StringAttributeMetadata` |
| `RequiredLevel`, `IsAuditEnabled`, `FormatName`, `DateTimeBehavior` en valeur simple | `{ Value: … }` |
| `Options: [A, B]` | `OptionSet` local, valeurs `<préfixe d'option>0000`, `0001`… |
| `GlobalOptionSet: Categorie` | liaison au choix global (du YAML ou existant) |
| `TrueOption` / `FalseOption` (Boolean) | `BooleanOptionSetMetadata` (défaut Oui/Non, ou Yes/No) |
| `AttributeType: Lookup` + `Targets` | relation 1:N générée (`RelationshipSchemaName` et `CascadeConfiguration` optionnels) |
| `LogicalName: account` (au lieu de `SchemaName`) | table existante : on n'y ajoute que des colonnes et des clés |
| `SourceType: Formula` | `SourceType: 3` : colonne formule, créée sans formule (à saisir dans le maker) |

Les références (`Targets`, `GlobalOptionSet`, `KeyAttributes`) visent d'abord un élément du YAML, par son nom sans préfixe ; sinon un nom logique existant.

Relations générées : nommées `<préfixe>_<table>_<colonne>_<cible>` (ex. `pptst_pptache_projet_ppprojet`), `RelationshipSchemaName` pour forcer un autre nom.

## Types de colonnes

| AttributeType | Options | Défauts |
|---|---|---|
| `String` | `MaxLength`, `FormatName` (Text, Email, Url, Phone, TextArea, TickerSymbol, Json, RichText) | 100, Text |
| `Memo` | `MaxLength`, `FormatName` | 2000, TextArea |
| `Integer` | `MinValue`, `MaxValue`, `Format` (None, Duration, TimeZone, Language, Locale) | bornes Int32, None |
| `Decimal` / `Double` | `MinValue`, `MaxValue`, `Precision` | ±100 milliards, 2 |
| `Money` | `MinValue`, `MaxValue`, `Precision`, `PrecisionSource` | précision de la devise, ou `Precision` si donné |
| `DateTime` | `Format` (DateOnly, DateAndTime), `DateTimeBehavior` (UserLocal, DateOnly, TimeZoneIndependent) | DateAndTime, UserLocal |
| `Boolean` | `TrueOption`, `FalseOption`, `DefaultValue` | Oui / Non, false |
| `Picklist` / `MultiSelectPicklist` | `Options` ou `GlobalOptionSet`, `DefaultFormValue` | |
| `Lookup` | `Targets` (une table), `RelationshipSchemaName`, `CascadeConfiguration` | Delete RemoveLink, le reste NoCascade |
| `File` | `MaxSizeInKB` | 32768 (32 Mo) |
| `Image` | `MaxSizeInKB`, `CanStoreFullImage`, `IsPrimaryImage` | 10240, true, false |

Communs : `SchemaName`, `DisplayName`, `Description`, `RequiredLevel` (None, Recommended, ApplicationRequired), `IsAuditEnabled`, `SourceType: Formula` (types `String`, `Integer`, `Decimal`, `Boolean`, `DateTime`).

Tables : `DisplayCollectionName`, `Description`, `OwnershipType` (UserOwned, OrganizationOwned), `HasActivities`, `HasNotes`, `ChangeTrackingEnabled`, `IsAuditEnabled`, `IsQuickCreateEnabled`, `EntityColor`, `PrimaryName` (obligatoire), `Keys`.

## Périmètre

- Fait : tables, colonnes des types ci-dessus (dont fichier, image et formule sans formule), choix locaux et globaux, lookups, clés alternatives, compléments de tables existantes, modifications non destructives.
- Hors périmètre : relations N:N, changements de type et suppressions, formules des colonnes formule, formulaires et vues, colonnes calculées et cumuls, libellés multilingues.

## Points d'attention

- Création lente : de 1 à 30 s par élément (une table avec une quinzaine de colonnes : ~1 min 30).
- L'index d'une clé alternative est construit en tâche de fond : `apply` rend la main avant ; un échec apparaît au `plan` suivant.
- Tables standards complétées (`contact`…) : ajoutées à la solution sans leurs sous-composants, avec seulement les colonnes créées.
- Proxy d'entreprise qui inspecte le TLS : Node utilise aussi les certificats du système.
- Profil pac lu directement dans `%LOCALAPPDATA%\Microsoft\PowerAppsCLI\authprofiles_v2.json` (`pac auth who` peut prendre 30 s) ; format non documenté, repli sur `pac auth who` s'il change.
- Détails de l'API et pièges : `reference/docs/dataverse-web-api.md`.
- Profil pac lu directement dans `%LOCALAPPDATA%\Microsoft\PowerAppsCLIuthprofiles_v2.json` (`pac auth who` peut prendre 30 s) ; format non documenté, repli sur `pac auth who` s'il change.
- Détails de l'API et pièges : `reference/docs/dataverse-web-api.md`.
- Divergence YAML / modifications faites dans le maker : détectée par `plan`, et ramenée au YAML par `apply` pour les propriétés modifiables (le YAML est la source de vérité).
- Nom principal : Dataverse ignore `MaxLength` à la création de la table (850) ; le `plan` suivant propose de l'appliquer.
- `HasNotes: true` n'est pas pris en compte à la création de la table ; le `plan` suivant l'active.
